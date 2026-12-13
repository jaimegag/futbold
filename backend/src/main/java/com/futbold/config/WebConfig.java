package com.futbold.config;

import com.futbold.playerview.PlayerViewInterceptor;
import com.futbold.storage.UploadProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@EnableConfigurationProperties(UploadProperties.class)
@RequiredArgsConstructor
public class WebConfig implements WebMvcConfigurer {

    private final PlayerViewInterceptor playerViewInterceptor;
    private final UploadProperties uploadProperties;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/api/files/photos/**")
            .addResourceLocations("file:" + uploadProperties.dir() + "/");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(playerViewInterceptor)
                .addPathPatterns("/api/player/**");
    }
}
