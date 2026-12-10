package com.voyage.trips;

import com.voyage.recommendations.RecommendationResponse;
import com.voyage.recommendations.TravelInsightsClient;
import com.voyage.recommendations.QuestionRequest;
import com.voyage.recommendations.AnswerResponse;
import com.voyage.auth.AuthController;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
public class TripController {
    private final TripService tripService;
    private final TravelInsightsClient travelInsightsClient;

    public TripController(TripService tripService, TravelInsightsClient travelInsightsClient) {
        this.tripService = tripService;
        this.travelInsightsClient = travelInsightsClient;
    }

    @GetMapping
    public List<TripResponse> listTrips(HttpSession session) { return tripService.list(AuthController.requireUserId(session)); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TripResponse createTrip(@Valid @RequestBody TripRequest request, HttpSession session) {
        return tripService.create(request, AuthController.requireUserId(session));
    }

    @GetMapping("/{id}/insights")
    public RecommendationResponse getInsights(@PathVariable Long id, HttpSession session) {
        return travelInsightsClient.recommendFor(tripService.get(id, AuthController.requireUserId(session)));
    }

    @PostMapping("/{id}/questions")
    public AnswerResponse askQuestion(@PathVariable Long id, @Valid @RequestBody QuestionRequest request, HttpSession session) {
        return travelInsightsClient.answerQuestion(tripService.get(id, AuthController.requireUserId(session)), request.question());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTrip(@PathVariable Long id, HttpSession session) { tripService.delete(id, AuthController.requireUserId(session)); }
}
