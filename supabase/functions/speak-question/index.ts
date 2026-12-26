
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string" || !text.trim()) {
      return new Response(
        JSON.stringify({ error: "Question text is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const apiKey = Deno.env.get("SARVAM_API_KEY");

    if (!apiKey) {
      throw new Error("SARVAM_API_KEY is not configured");
    }

    const response = await fetch(
      "https://api.sarvam.ai/text-to-speech",
      {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: text.trim(),
          model: "bulbul:v4-flash",
          speaker: "ashutosh_hi_conversational",
          language_code: "en-IN",
          pace: 1.0,
          speech_sample_rate: 24000,
          output_audio_codec: "mp3",
        }),
      },
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("Sarvam TTS error:", error);
      return new Response(
        JSON.stringify({ error: "Speech generation failed" }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const result = await response.json();

    if (!result.audios?.[0]) {
      throw new Error("Sarvam returned no audio");
    }

    return new Response(
      JSON.stringify({
        audioBase64: result.audios[0],
        contentType: "audio/mpeg",
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  } catch (error) {
    console.error("speak-question error:", error);

    return new Response(
      JSON.stringify({ error: "Unable to generate interviewer voice" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
