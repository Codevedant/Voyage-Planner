package com.voyage.trips;

import com.voyage.auth.AppUser;
import com.voyage.auth.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;

@Configuration
class SeedData {
    @Bean
    CommandLineRunner seedTrips(UserRepository users, TripRepository trips, PasswordEncoder passwordEncoder) {
        return args -> {
            AppUser demo = users.findByEmailIgnoreCase("hello@voyage.test").orElseGet(() ->
                    users.save(new AppUser("Alex Morgan", "hello@voyage.test", passwordEncoder.encode("welcome123"))));
            if (trips.count() == 0) {
                trips.saveAll(List.of(
                        new Trip(demo, "Kyoto in bloom", "Kyoto", "Japan", LocalDate.now().plusDays(30),
                                LocalDate.now().plusDays(35), 2, List.of("food", "culture", "gardens")),
                        new Trip(demo, "Lisbon long weekend", "Lisbon", "Portugal", LocalDate.now().plusDays(65),
                                LocalDate.now().plusDays(68), 3, List.of("architecture", "food", "coast"))
                ));
            }
        };
    }
}
