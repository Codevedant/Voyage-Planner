package com.voyage.trips;

import com.voyage.auth.AppUser;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "trips")
public class Trip {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(nullable = false, length = 120) private String title;
    @Column(nullable = false, length = 100) private String city;
    @Column(nullable = false, length = 100) private String country;
    @Column(nullable = false) private LocalDate startDate;
    @Column(nullable = false) private LocalDate endDate;
    @Column(nullable = false) private Integer travelers;
    @Column private Integer adults;
    @Column private Integer children;
    @Column(length = 100) private String origin;
    @Column(precision = 12, scale = 2) private BigDecimal budget;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "trip_interests", joinColumns = @JoinColumn(name = "trip_id"))
    @Column(name = "interest", nullable = false, length = 60)
    private List<String> interests = new ArrayList<>();

    protected Trip() { }

    public Trip(AppUser user, String title, String city, String country, LocalDate startDate, LocalDate endDate,
                Integer travelers, List<String> interests) {
        this(user, title, city, country, startDate, endDate, travelers, interests, null, null);
    }

    public Trip(AppUser user, String title, String city, String country, LocalDate startDate, LocalDate endDate,
                Integer travelers, List<String> interests, String origin, BigDecimal budget) {
        this(user, title, city, country, startDate, endDate, travelers, interests, origin, budget, null, null);
    }

    public Trip(AppUser user, String title, String city, String country, LocalDate startDate, LocalDate endDate,
                Integer travelers, List<String> interests, String origin, BigDecimal budget, Integer adults, Integer children) {
        this.user = user;
        this.title = title;
        this.city = city;
        this.country = country;
        this.startDate = startDate;
        this.endDate = endDate;
        this.travelers = travelers;
        this.adults = adults;
        this.children = children;
        this.interests = new ArrayList<>(interests);
        this.origin = origin;
        this.budget = budget;
    }

    public Long getId() { return id; }
    public AppUser getUser() { return user; }
    public String getTitle() { return title; }
    public String getCity() { return city; }
    public String getCountry() { return country; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public Integer getTravelers() { return travelers; }
    public Integer getAdults() { return adults; }
    public Integer getChildren() { return children; }
    public List<String> getInterests() { return interests; }
    public String getOrigin() { return origin; }
    public BigDecimal getBudget() { return budget; }
}
