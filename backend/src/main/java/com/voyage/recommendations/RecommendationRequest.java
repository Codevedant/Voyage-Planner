package com.voyage.recommendations;

import java.util.List;
import java.math.BigDecimal;

public record RecommendationRequest(String origin, String city, String country, long days, int travelers,
                                    BigDecimal budget, List<String> interests, Integer adults, Integer children) { }
