package com.example.threadcomparison;

import com.example.threadcomparison.service.ThreadService;
import org.openjdk.jmh.annotations.*;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;

import java.util.concurrent.TimeUnit;

@BenchmarkMode({Mode.AverageTime, Mode.Throughput})
@OutputTimeUnit(TimeUnit.MILLISECONDS)
@State(Scope.Benchmark)
@Fork(1)
@Threads(100)
@Warmup(iterations = 2, time = 5)
@Measurement(iterations = 3, time = 5)
public class ThreadBenchmark {

    private ConfigurableApplicationContext context;
    private ThreadService threadService;

    @Setup
    public void setup() {
        this.context = SpringApplication.run(ThreadComparisonApplication.class);
        this.threadService = context.getBean(ThreadService.class);
    }

    @TearDown
    public void tearDown() {
        this.context.close();
    }

    @Benchmark
    public void benchmarkVirtual() {
        threadService.aggregateTravelVirtual();
    }

    @Benchmark
    public void benchmarkPlatform() {
        threadService.aggregateTravelPlatform();
    }


    public static void main(String[] args) throws Exception {
        org.openjdk.jmh.runner.options.Options opt = new org.openjdk.jmh.runner.options.OptionsBuilder()
                .include(ThreadBenchmark.class.getSimpleName())
                .jvmArgs("--enable-preview")
                .addProfiler(org.openjdk.jmh.profile.GCProfiler.class)
                .resultFormat(org.openjdk.jmh.results.format.ResultFormatType.JSON)
                .result("12 Threads - 100 users.json")
                .build();

        new org.openjdk.jmh.runner.Runner(opt).run();
    }
}
