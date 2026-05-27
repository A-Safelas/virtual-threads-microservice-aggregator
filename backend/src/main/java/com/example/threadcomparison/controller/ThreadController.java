package com.example.threadcomparison.controller;

import com.example.threadcomparison.dto.BenchmarkResponse;
import com.example.threadcomparison.dto.TravelModels;
import com.example.threadcomparison.service.ThreadService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.concurrent.Executors;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import java.util.*;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ThreadController {

    private final ThreadService threadService;

    @GetMapping("/scientific-results")
    public List<Map<String, Object>> getScientificResults() throws IOException {
        PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
        Resource[] resources = resolver.getResources("classpath:results/*.json");

        List<Map<String, Object>> allResults = new ArrayList<>();

        for (Resource resource : resources) {
            String content = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            Map<String, Object> fileData = new HashMap<>();
            fileData.put("fileName", resource.getFilename());
            fileData.put("data", content);
            allResults.add(fileData);
        }
        return allResults;
    }

    @GetMapping("/stress-test/{type}")
    public BenchmarkResponse stressTest(@PathVariable String type, @RequestParam int concurrentUsers) {
        long start = System.currentTimeMillis();

        try (var executor = type.equals("virtual") ? Executors.newVirtualThreadPerTaskExecutor() : Executors.newFixedThreadPool(50)) {

            for (int i = 0; i < concurrentUsers; i++) {
                executor.submit(() -> {
                    if (type.equals("virtual")) {
                        threadService.aggregateTravelVirtual();
                    } else {
                        threadService.aggregateTravelPlatform();
                    }
                });
            }
        }

        long end = System.currentTimeMillis();
        return new BenchmarkResponse(type.toUpperCase() + " stress test finished for " + concurrentUsers + " users", (end - start));
    }

    @GetMapping("/flights")
    public TravelModels.Flight getFlight()throws InterruptedException{
        Thread.sleep(500);
        return TravelModels.Flight.builder().company("Aegean Airlines").price(150.0).build();
    }

    @GetMapping("/hotels")
    public TravelModels.Hotel getHotel()throws InterruptedException {
        Thread.sleep(800);
        return TravelModels.Hotel.builder().name("Grand Hyatt Athens").price(220.0).build();
    }

    @GetMapping("/cars")
    public TravelModels.Car getCar()throws InterruptedException {
        Thread.sleep(300);
        return TravelModels.Car.builder().provider("Hertz").price(45.0).build();
    }

    @GetMapping("/travel-virtual")
    public BenchmarkResponse getVirtual() {
        long start = System.currentTimeMillis();
        var bundle = threadService.aggregateTravelVirtual();
        long end = System.currentTimeMillis();

        return new BenchmarkResponse(
                "Virtual Threads Aggregation Successful for: " + bundle.flight().company(),
                (end - start)
        );
    }

    @GetMapping("/travel-platform")
    public BenchmarkResponse getPlatform() {
        long start = System.currentTimeMillis();
        var bundle = threadService.aggregateTravelPlatform();
        long end = System.currentTimeMillis();

        return new BenchmarkResponse(
                "Platform Threads Aggregation Successful for: " + bundle.flight().company(),
                (end - start)
        );
    }

}