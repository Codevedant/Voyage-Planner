package com.voyage.trips;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record TripRequest(
        @NotBlank @Size(max = 120) String title,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 100) String country,
        @NotNull @FutureOrPresent LocalDate startDate,
        @NotNull @FutureOrPresent LocalDate endDate,
        @NotNull @Min(1) @Max(20) Integer travelers,
        @NotEmpty @Size(max = 8) List<@NotBlank @Size(max = 60) String> interests,
        @NotBlank @Size(max = 100) String origin,
        @NotNull @DecimalMin("1.00") @Digits(integer = 10, fraction = 2) BigDecimal budget,
        @Min(1) @Max(20) Integer adults,
        @Min(0) @Max(19) Integer children
) { }
