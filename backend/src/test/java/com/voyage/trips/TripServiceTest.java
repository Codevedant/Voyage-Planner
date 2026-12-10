package com.voyage.trips;

import com.voyage.auth.AppUser;
import com.voyage.auth.UserRepository;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class TripServiceTest {
    private final TripRepository trips = mock(TripRepository.class);
    private final UserRepository users = mock(UserRepository.class);
    private final TripService service = new TripService(trips, users);

    private TripRequest request(int total, Integer adults, Integer children) {
        return new TripRequest("Family trip", "Kyoto", "Japan", LocalDate.now().plusDays(1),
                LocalDate.now().plusDays(3), total, List.of("culture"), "Pune", new BigDecimal("30000"), adults, children);
    }

    @Test
    void savesAndReturnsGroupComposition() {
        when(users.findById(1L)).thenReturn(Optional.of(new AppUser("Test", "test@example.com", "hash")));
        when(trips.save(any(Trip.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TripResponse response = service.create(request(5, 2, 3), 1L);

        assertEquals(5, response.travelers());
        assertEquals(2, response.adults());
        assertEquals(3, response.children());
    }

    @Test
    void rejectsMismatchedOrIncompleteCounts() {
        assertThrows(ResponseStatusException.class, () -> service.create(request(5, 2, 2), 1L));
        assertThrows(ResponseStatusException.class, () -> service.create(request(5, 2, null), 1L));
        verifyNoInteractions(trips, users);
    }

    @Test
    void acceptsLegacyTripsAndValidatesCountLimits() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertTrue(validator.validate(request(2, null, null)).isEmpty());
            assertTrue(validator.validate(request(20, 1, 19)).isEmpty());
            assertFalse(validator.validate(request(1, 0, 1)).isEmpty());
            assertFalse(validator.validate(request(21, 2, 19)).isEmpty());
        }
        when(users.findById(1L)).thenReturn(Optional.of(new AppUser("Test", "test@example.com", "hash")));
        when(trips.save(any(Trip.class))).thenAnswer(invocation -> invocation.getArgument(0));
        TripResponse legacy = service.create(request(2, null, null), 1L);
        assertNull(legacy.adults());
        assertNull(legacy.children());
    }
}
