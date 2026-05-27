package com.example.threadcomparison.service;

import com.example.threadcomparison.dto.TravelModels.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.StructuredTaskScope;

@Service
@RequiredArgsConstructor
public class ThreadService {
    private final RestClient restClient;
    private static final ExecutorService PLATFORM_POOL = Executors.newFixedThreadPool(12);


    public TravelBundle aggregateTravelVirtual() {
        long start = System.currentTimeMillis();

        Flight flightResult;
        Hotel hotelResult;
        Car carResult;

        try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {

            StructuredTaskScope.Subtask<Flight> flightSubtask = scope.fork(() ->
                    restClient.get().uri("http://localhost:8080/api/flights").retrieve().body(Flight.class));

            StructuredTaskScope.Subtask<Hotel> hotelSubtask = scope.fork(() ->
                    restClient.get().uri("http://localhost:8080/api/hotels").retrieve().body(Hotel.class));

            StructuredTaskScope.Subtask<Car> carSubtask = scope.fork(() ->
                    restClient.get().uri("http://localhost:8080/api/cars").retrieve().body(Car.class));

            scope.join();
            scope.throwIfFailed();

            flightResult = flightSubtask.get();
            hotelResult = hotelSubtask.get();
            carResult = carSubtask.get();

        } catch (Exception e) {
            throw new RuntimeException("Virtual Thread failure", e);
        }
        
        long end = System.currentTimeMillis();

        return new TravelBundle(flightResult, hotelResult, carResult, (end - start));
    }

    public TravelBundle aggregateTravelPlatform(){
        long start = System.currentTimeMillis();

        var flightFuture = CompletableFuture.supplyAsync(() ->
                restClient.get().uri("http://localhost:8080/api/flights").retrieve().body(Flight.class), PLATFORM_POOL);

        var hotelFuture = CompletableFuture.supplyAsync(() ->
                restClient.get().uri("http://localhost:8080/api/hotels").retrieve().body(Hotel.class), PLATFORM_POOL);

        var carFuture = CompletableFuture.supplyAsync(() ->
                restClient.get().uri("http://localhost:8080/api/cars").retrieve().body(Car.class), PLATFORM_POOL);

        CompletableFuture.allOf(flightFuture, hotelFuture, carFuture).join();
        long end = System.currentTimeMillis();

        return new TravelBundle(flightFuture.join(), hotelFuture.join(), carFuture.join(), (end - start));
    }
}
