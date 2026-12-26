// DevaHire realtime transcription relay
// Browser -> Supabase Edge Function -> Sarvam Saaras v4 Realtime WebSocket.
//
// Deploy this function with JWT verification disabled at the Supabase gateway.
// This function independently validates the Supabase user JWT sent in the
// "jwt-<access_token>" WebSocket subprotocol. Never expose SARVAM_API_KEY
// in browser code.

import { createClient } from "npm:@supabase/supabase-js@2";

const SARVAM_REALTIME_URL =
  "wss://api.sarvam.ai/speech-to-text-realtime/ws";

// Close before the Supabase Free worker's 150-second hard wall-clock limit.
// The browser client must reconnect and start a fresh Sarvam segment.
const MAX_CONNECTION_MS = 115_000;

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if ((req.headers.get("upgrade") ?? "").toLowerCase() !== "websocket") {
    return jsonError("WebSocket upgrade required.", 426);
  }

  // Supabase browser WebSocket authentication pattern.
  const offeredProtocols = (req.headers.get("sec-websocket-protocol") ?? "")
    .split(",")
    .map((item) => item.trim());

  const jwtProtocol = offeredProtocols.find((item) => item.startsWith("jwt-"));
  const accessToken = jwtProtocol?.slice(4);

  if (!accessToken) {
    return jsonError("Supabase login is required.", 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const sarvamApiKey = Deno.env.get("SARVAM_API_KEY");

  if (!supabaseUrl || !supabaseAnonKey || !sarvamApiKey) {
    console.error("Required server environment variable is missing.");
    return jsonError("Server configuration is incomplete.", 500);
  }

  // Validate the user's access token before opening the Sarvam connection.
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } =
    await supabase.auth.getUser(accessToken);

  if (authError || !authData.user) {
    return jsonError("Your login session is invalid. Please sign in again.", 401);
  }

  // Select the non-secret application protocol. Never echo the JWT protocol
  // back to the browser as the negotiated WebSocket subprotocol.
  if (!offeredProtocols.includes("deva-transcription")) {
    return jsonError("Unsupported WebSocket protocol.", 400);
  }

  const { socket: clientSocket, response } = Deno.upgradeWebSocket(req, {
    protocol: "deva-transcription",
  });

  let sarvamSocket: WebSocket | null = null;
  let closed = false;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  const queuedMessages: string[] = [];

  const sendClient = (payload: unknown) => {
    if (clientSocket.readyState === WebSocket.OPEN) {
      clientSocket.send(JSON.stringify(payload));
    }
  };

  const closeRelay = (
    code = 1000,
    reason = "Session ended",
  ) => {
    if (closed) return;
    closed = true;

    if (reconnectTimer) clearTimeout(reconnectTimer);

    try {
      if (sarvamSocket && sarvamSocket.readyState < WebSocket.CLOSING) {
        sarvamSocket.close(code, reason.slice(0, 120));
      }
    } catch {
      // Ignore socket cleanup errors.
    }

    try {
      if (clientSocket.readyState < WebSocket.CLOSING) {
        clientSocket.close(code, reason.slice(0, 120));
      }
    } catch {
      // Ignore socket cleanup errors.
    }
  };

  // Prevent the Edge worker from being retired as idle while sockets are open.
  const closedPromise = new Promise<void>((resolve) => {
    clientSocket.addEventListener("close", () => {
      closeRelay();
      resolve();
    }, { once: true });

    clientSocket.addEventListener("error", () => {
      closeRelay(1011, "Client WebSocket error");
      resolve();
    }, { once: true });
  });

  // @ts-ignore Supabase Edge Runtime lifecycle API.
  EdgeRuntime.waitUntil(closedPromise);

  // The Free plan has a 150-second wall-clock limit. Ask the browser to
  // reconnect before that limit; the frontend must preserve the interview
  // transcript and start a new Sarvam segment after this event.
  reconnectTimer = setTimeout(() => {
    sendClient({
      event: "relay.reconnect_required",
      message: "Please reconnect to continue live transcription.",
    });
    closeRelay(1012, "Reconnect required");
  }, MAX_CONNECTION_MS);

  clientSocket.onmessage = (event: MessageEvent) => {
    if (closed) return;

    if (typeof event.data !== "string") {
      sendClient({
        event: "error",
        message: "Expected JSON messages containing base64 audio.",
      });
      return;
    }

    let message: { event?: string; audio?: string };
    try {
      message = JSON.parse(event.data);
    } catch {
      sendClient({ event: "error", message: "Invalid JSON message." });
      return;
    }

    const supportedEvents = new Set([
      "audio_input",
      "speech_start",
      "speech_end",
      "flush",
      "config.update",
      "ping",
      "end",
    ]);

    if (!message.event || !supportedEvents.has(message.event)) {
      sendClient({ event: "error", message: "Unsupported realtime event." });
      return;
    }

    if (message.event === "audio_input" && typeof message.audio !== "string") {
      sendClient({
        event: "error",
        message: 'audio_input requires a base64 "audio" field.',
      });
      return;
    }

    if (sarvamSocket?.readyState === WebSocket.OPEN) {
      sarvamSocket.send(event.data);
    } else if (queuedMessages.length < 50) {
      queuedMessages.push(event.data);
    } else {
      sendClient({
        event: "error",
        message: "Transcription connection is busy. Please retry.",
      });
    }

    if (message.event === "end") {
      // Sarvam sends session.end before its socket is closed.
      // Allow its response to reach the browser before closing.
      setTimeout(() => closeRelay(1000, "Transcription ended"), 1500);
    }
  };

  clientSocket.onclose = () => closeRelay();
  clientSocket.onerror = () => closeRelay(1011, "Client WebSocket error");

  const upstreamUrl = new URL(SARVAM_REALTIME_URL);
  upstreamUrl.searchParams.set("model", "saaras:v4");
  upstreamUrl.searchParams.set("language_code", "auto");
  upstreamUrl.searchParams.set("mode", "transcribe");
  upstreamUrl.searchParams.set("stream_type", "balanced");
  upstreamUrl.searchParams.set("endpointing", "vad");
  upstreamUrl.searchParams.set("encoding", "linear16");
  upstreamUrl.searchParams.set("sample_rate", "16000");
  upstreamUrl.searchParams.set("silence_duration_ms", "900");
  upstreamUrl.searchParams.set("min_speech_duration_ms", "250");

  try {
    // Sarvam's documented browser-compatible WebSocket auth protocol.
    sarvamSocket = new WebSocket(
      upstreamUrl.toString(),
      [`api-subscription-key.${sarvamApiKey}`],
    );

    sarvamSocket.onopen = () => {
      sendClient({ event: "relay.connected" });

      while (
        queuedMessages.length > 0 &&
        sarvamSocket?.readyState === WebSocket.OPEN
      ) {
        sarvamSocket.send(queuedMessages.shift()!);
      }
    };

    sarvamSocket.onmessage = (event: MessageEvent) => {
      if (!closed && clientSocket.readyState === WebSocket.OPEN) {
        clientSocket.send(event.data);
      }
    };

    sarvamSocket.onerror = () => {
      sendClient({
        event: "error",
        message: "Could not connect to Sarvam realtime transcription.",
        is_fatal: true,
      });
      closeRelay(1011, "Sarvam connection error");
    };

    sarvamSocket.onclose = (event: CloseEvent) => {
      if (!closed) {
        sendClient({
          event: "relay.closed",
          code: event.code,
          reason: event.reason || "Sarvam connection closed",
        });
        closeRelay(event.code || 1000, event.reason || "Sarvam connection closed");
      }
    };
  } catch (error) {
    console.error("Unable to initialize Sarvam WebSocket:", error);
    sendClient({
      event: "error",
      message: "Unable to start the Sarvam transcription connection.",
      is_fatal: true,
    });
    closeRelay(1011, "Unable to start Sarvam connection");
  }

  return response;
});
