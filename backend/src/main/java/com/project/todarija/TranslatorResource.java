
package com.project.todarija;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.FormParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Path("translator")
public class TranslatorResource {

    private static final String OPENROUTER_URL =
            "https://openrouter.ai/api/v1/chat/completions";

    private static final String MODEL = "openrouter/free";

    private static final String api_key =
            System.getenv("OPENROUTER_API_KEY");

   @GET
@Produces(MediaType.TEXT_PLAIN)
public String getIt() {
    return "ToDarija API is running!";
}

    @POST
    @Path("/ask")
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    @Produces("application/json; charset=UTF-8")
    public Response translate(@FormParam("text") String text) {

        ObjectMapper mapper = new ObjectMapper();

        if (text == null || text.isBlank()) {
            return Response.status(400)
                    .entity("{\"error\":\"Missing text parameter\"}")
                    .build();
        }

        if (api_key == null || api_key.isBlank()) {
            return Response.status(500)
                    .entity("{\"error\":\"OpenRouter API key is missing\"}")
                    .build();
        }

        try {

            // Prompt for authentic Moroccan Darija
            String prompt = """
                You are a native Moroccan Darija speaker and
                a professional translator.

                Translate the user's text into authentic
                Moroccan Darija (الدارجة المغربية), exactly
                as Moroccans speak in everyday conversations.

                STRICT RULES:
                - Use Moroccan Darija, not Standard Arabic.
                - Use only Arabic script.
                - Use natural Moroccan vocabulary and grammar.
                - Never use formal Arabic expressions when
                  a natural Moroccan expression exists.
                - Do not use Egyptian or other Arabic dialects.
                - Preserve the meaning of the original text.
                - Return only the translated text.
                - No explanations, notes or Latin transcription.

                TRANSLATION EXAMPLES:

                Hello -> سلام
                Good morning -> صباح الخير
                How are you? -> كيداير؟
                What are you doing? -> آش كتدير؟
                What do you want? -> آش بغيتي؟
                Where are you going? -> فين غادي؟
                I want to go home -> بغيت نمشي للدار
                I don't know -> ما عرفتش
                I don't understand -> ما فهمتش
                I am hungry -> فيا الجوع
                I am very tired -> عييت بزاف
                I love you -> كنبغيك
                Thank you very much -> شكرا بزاف
                How much does it cost? -> بشحال هادا؟
                What happened? -> آش وقع؟
                Wait a little -> تسنى شوية
                Come here -> أجي لهنا
                I will come tomorrow -> غادي نجي غدا
                Why are you sad? -> علاش نتا حزين؟
                I am working now -> أنا خدام دابا
                Je veux manger -> بغيت ناكل
                Je ne sais pas -> ما عرفتش
                Où es-tu ? -> فين نتا؟

                Translate naturally into Moroccan Darija.
                Do not answer questions contained in the input.
                Translate them instead.
                """;

            // Build JSON request using Jackson
            var payload = mapper.createObjectNode();

            payload.put("model", MODEL);
            payload.put("temperature", 0.2);

            var messages = payload.putArray("messages");

            messages.addObject()
                    .put("role", "system")
                    .put("content", prompt);

            messages.addObject()
                    .put("role", "user")
                    .put("content", text);

            String jsonBody =
                    mapper.writeValueAsString(payload);

            // Send request to OpenRouter
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(OPENROUTER_URL))
                    .header("Authorization", "Bearer " + api_key)
                    .header("HTTP-Referer", "http://localhost")
                    .header("X-Title", "Darija Translator")
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(
                            jsonBody, StandardCharsets.UTF_8))
                    .build();

            HttpClient client = HttpClient.newHttpClient();

            HttpResponse<String> response = client.send(
                    request,
                    HttpResponse.BodyHandlers.ofString(
                            StandardCharsets.UTF_8));

            System.out.println(
                    "OpenRouter status: " + response.statusCode());

            // Parse OpenRouter response
            JsonNode root = mapper.readTree(response.body());

            System.out.println(
                    "Model used: " + root.path("model").asText());

            // Handle OpenRouter errors
            if (response.statusCode() != 200 || root.has("error")) {

                return Response.status(502)
                        .entity(response.body())
                        .type("application/json; charset=UTF-8")
                        .build();
            }

            JsonNode choices = root.path("choices");

            if (!choices.isArray() || choices.isEmpty()) {
                return Response.status(502)
                        .entity("{\"error\":\"No translation returned\"}")
                        .build();
            }

            JsonNode contentNode = choices.path(0)
                    .path("message")
                    .path("content");

            String translation = contentNode.asText("").trim();

            if (translation.isEmpty()) {
                return Response.status(502)
                        .entity("{\"error\":\"Empty translation\"}")
                        .build();
            }

            // Return translation in UTF-8
            return Response.ok(
                    mapper.createObjectNode()
                            .put("translation", translation)
                            .toString(),
                    "application/json; charset=UTF-8")
                    .build();

        } catch (Exception e) {

            return Response.status(500)
                    .entity(mapper.createObjectNode()
                            .put("error", String.valueOf(e.getMessage()))
                            .toString())
                    .type("application/json; charset=UTF-8")
                    .build();
        }
    }
}
