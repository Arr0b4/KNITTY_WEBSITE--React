package com.knitty.knitty_backend.config;

import com.knitty.knitty_backend.controllers.PatternMediaStorage;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class PatternMediaConfig implements WebMvcConfigurer {
    private final PatternMediaStorage storage;
    public PatternMediaConfig(PatternMediaStorage storage) { this.storage=storage; }
    @Override public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**").addResourceLocations(storage.directory().toUri().toString());
    }
}
