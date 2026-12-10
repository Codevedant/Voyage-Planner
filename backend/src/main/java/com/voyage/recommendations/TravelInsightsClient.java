package com.voyage.recommendations;

import com.voyage.trips.Trip;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.time.temporal.ChronoUnit;
import java.time.Duration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import java.util.HashMap;
import java.util.Map;

@Component
public class TravelInsightsClient {
    private final RestClient client;
    public TravelInsightsClient(@Value("${recommendation.service.url}") String serviceUrl) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofMinutes(5));
        this.client = RestClient.builder().requestFactory(factory).baseUrl(serviceUrl).build();
    }
    public RecommendationResponse recommendFor(Trip trip) {
        long days = ChronoUnit.DAYS.between(trip.getStartDate(), trip.getEndDate()) + 1;
        try {
            return client.post().uri("/recommendations")
                    .body(new RecommendationRequest(trip.getOrigin() == null ? "Not specified" : trip.getOrigin(),
                            trip.getCity(), trip.getCountry(), days, trip.getTravelers(), trip.getBudget(), trip.getInterests(),
                            trip.getAdults(), trip.getChildren()))
                    .retrieve().body(RecommendationResponse.class);
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Trip planning is unavailable. Check that Ollama is running and the configured model is installed.");
        }
    }

    public AnswerResponse answerQuestion(Trip trip, String question) {
        long days = ChronoUnit.DAYS.between(trip.getStartDate(), trip.getEndDate()) + 1;
        Map<String, Object> body = new HashMap<>();
        body.put("origin", trip.getOrigin() == null ? "Not specified" : trip.getOrigin());
        body.put("city", trip.getCity());
        body.put("country", trip.getCountry());
        body.put("days", days);
        body.put("travelers", trip.getTravelers());
        if (trip.getAdults() != null) body.put("adults", trip.getAdults());
        if (trip.getChildren() != null) body.put("children", trip.getChildren());
        if (trip.getBudget() != null) body.put("budget", trip.getBudget());
        body.put("interests", trip.getInterests());
        body.put("question", question);
        try {
            return client.post().uri("/questions").body(body).retrieve().body(AnswerResponse.class);
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The travel assistant is unavailable. Check Ollama and try again.");
        }
    }
}
