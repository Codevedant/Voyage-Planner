package com.voyage.trips;

import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;

public record TripResponse(Long id, String title, String city, String country, LocalDate startDate,
                           LocalDate endDate, Integer travelers, List<String> interests, String origin, BigDecimal budget,
                           Integer adults, Integer children) {
    public static TripResponse from(Trip trip) {
        return new TripResponse(trip.getId(), trip.getTitle(), trip.getCity(), trip.getCountry(),
                trip.getStartDate(), trip.getEndDate(), trip.getTravelers(), trip.getInterests(), trip.getOrigin(), trip.getBudget(),
                trip.getAdults(), trip.getChildren());
    }
}
