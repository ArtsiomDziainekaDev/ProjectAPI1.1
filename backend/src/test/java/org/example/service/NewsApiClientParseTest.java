package org.example.service;

import org.junit.jupiter.api.Test;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class NewsApiClientParseTest {

    @Test
    void parseNewsResponse_WithNullFields_KeepsTheArticle() {
        NewsApiClient client = new NewsApiClient(WebClient.builder());
        String json = """
                {
                  "articles": [
                    {
                      "title": "Bitcoin rises",
                      "description": null,
                      "url": "https://example.com/btc",
                      "urlToImage": null,
                      "source": { "name": null },
                      "publishedAt": "2026-01-15T10:30:00Z"
                    }
                  ]
                }
                """;

        List<NewsApiClient.RawNewsItem> items = client.parseNewsResponse(json);

        assertEquals(1, items.size());
        assertEquals("Bitcoin rises", items.get(0).title);
        assertEquals("", items.get(0).description);
        assertEquals("", items.get(0).imageUrl);
        assertEquals("Unknown", items.get(0).source);
        assertEquals("2026-01-15T10:30:00Z", items.get(0).publishedAt);
    }
}
