package com.voyage.recommendations;

import java.util.List;

public record RecommendationResponse(String summary, List<DayPlan> days, List<String> packingTips,
                                     List<StayArea> stayAreas, List<Food> foods, BudgetEstimate budgetEstimate,
                                     String travelNotes) {
    public record DayPlan(int day, String title, List<String> activities) { }
    public record StayArea(String area, String reason) { }
    public record Food(String name, String description) { }
    public record BudgetEstimate(long transport, long accommodation, long food, long activities, long miscellaneous,
                                 long total, java.math.BigDecimal target, Boolean withinBudget, String assumptions) { }
}
