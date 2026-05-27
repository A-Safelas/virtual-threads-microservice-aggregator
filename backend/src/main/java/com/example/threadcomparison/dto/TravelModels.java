package com.example.threadcomparison.dto;

import lombok.Builder;

public class TravelModels {
    @Builder
    public record Flight(String company, double price){}
    @Builder
    public record Hotel(String name, double price){}
    @Builder
    public record Car(String provider, double price){}

    @Builder
    public record TravelBundle(Flight flight, Hotel hotel, Car car, long totalTimeMs){}
}
