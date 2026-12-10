package com.voyage.trips;

import com.voyage.auth.AppUser;
import com.voyage.auth.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class TripService {
    private final TripRepository trips;
    private final UserRepository users;

    public TripService(TripRepository trips, UserRepository users) {
        this.trips = trips;
        this.users = users;
    }

    public List<TripResponse> list(Long userId) {
        requireUser(userId);
        return trips.findAllByUserIdOrderByStartDateAsc(userId).stream().map(TripResponse::from).toList();
    }

    public TripResponse create(TripRequest request, Long userId) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date must be on or after the start date.");
        }
        if (ChronoUnit.DAYS.between(request.startDate(), request.endDate()) > 30) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trips are limited to 31 days.");
        }
        if ((request.adults() == null) != (request.children() == null)
                || (request.adults() != null && request.adults() + request.children() != request.travelers())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adults and children must add up to the total travelers.");
        }
        AppUser user = requireUser(userId);
        Trip trip = new Trip(user, request.title().trim(), request.city().trim(), request.country().trim(),
                request.startDate(), request.endDate(), request.travelers(), request.interests().stream()
                .map(String::trim).filter(value -> !value.isEmpty()).distinct().toList(), request.origin().trim(), request.budget(),
                request.adults(), request.children());
        return TripResponse.from(trips.save(trip));
    }

    public Trip get(Long id, Long userId) {
        return trips.findByIdAndUserId(id, userId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Trip not found."));
    }

    public void delete(Long id, Long userId) {
        if (!trips.existsByIdAndUserId(id, userId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Trip not found.");
        }
        trips.deleteById(id);
    }

    private AppUser requireUser(Long id) {
        return users.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found."));
    }
}
