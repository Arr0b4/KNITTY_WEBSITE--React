package com.knitty.knitty_backend.config;

import com.knitty.knitty_backend.models.Categoria;
import com.knitty.knitty_backend.models.Patron;
import com.knitty.knitty_backend.models.Usuario;
import com.knitty.knitty_backend.repositories.CategoriaRepository;
import com.knitty.knitty_backend.repositories.PatronRepository;
import com.knitty.knitty_backend.repositories.UsuarioRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/** Loads only demo designs, without deleting or modifying users' own uploads. */
@Configuration
public class PatternSeed {

    private static final List<String> CATEGORIES = List.of("Clothes", "Complements", "Home", "Plushies");

    // Retired demo pattern: keep its database row for existing references,
    // but do not insert it again or show it in the public catalog.
    private static final String RETIRED_GUIDE = "/patterns/home/home-6/guide.pdf";

    // These are the six obsolete "tutorial as separate article" gallery entries.
    // Deactivate them without deleting rows, so existing foreign keys remain valid.
    private static final Set<String> DUPLICATED_GUIDE_IMAGES = Set.of(
            "/gallery/home/home_1/home_1.jpg",
            "/gallery/home/home_2/HomeDecor_2.jpg",
            "/gallery/complements/complement_1/complement_1.jpg",
            "/gallery/plushies/plushie_1/plushie_1.jpg",
            "/gallery/plushies/plushie_2/plushie_2.jpg",
            "/gallery/clothes/clothe_10/clothe_10.jpg"
    );

    private record SeedItem(String title, String category, String cover, String guide, String author) {}

    @Bean
    ApplicationRunner populatePatterns(
            PatronRepository patterns,
            CategoriaRepository categories,
            UsuarioRepository users
    ) {
        return args -> {
            Map<String, Categoria> categoryByName = ensureCategories(categories);
            List<Patron> savedPatterns = new ArrayList<>(patterns.findAll());
            Map<String, Usuario> authorCache = new HashMap<>();

            // Complete PDF guides, including the designs that belong under Home.
            for (SeedItem seed : readSeed("patterns-seed.tsv")) {
                Patron existing = savedPatterns.stream()
                        .filter(pattern -> seed.guide().equals(pattern.getArchivoPdf()))
                        .findFirst().orElse(null);
                upsert(seed, existing, false, patterns, users, categoryByName, authorCache, savedPatterns);
            }

            // Each gallery design is ONE article. When there is a separate tutorial
            // image, it becomes that article's guide rather than another article.
            for (SeedItem seed : readSeed("gallery-patterns-seed.tsv")) {
                Patron existing = savedPatterns.stream()
                        .filter(pattern -> seed.cover().equals(pattern.getImagenUrl()))
                        .findFirst().orElse(null);
                upsert(seed, existing, true, patterns, users, categoryByName, authorCache, savedPatterns);
            }

            for (Patron pattern : savedPatterns) {
                if (RETIRED_GUIDE.equals(pattern.getArchivoPdf())) {
                    if (Boolean.TRUE.equals(pattern.getDisponible())) {
                        pattern.setDisponible(false);
                        patterns.save(pattern);
                    }
                    continue;
                }
                if (DUPLICATED_GUIDE_IMAGES.contains(pattern.getImagenUrl())) {
                    if (Boolean.TRUE.equals(pattern.getDisponible())) {
                        pattern.setDisponible(false);
                        patterns.save(pattern);
                    }
                    continue;
                }

                // Repair old Home items that earlier versions placed in Complements.
                // Other articles (including uploads by real users) are untouched.
                String image = pattern.getImagenUrl();
                if (image != null && (image.startsWith("/gallery/home/") || image.startsWith("/patterns/home/"))) {
                    Categoria home = categoryByName.get("Home");
                    if (home != null && (pattern.getCategoria() == null
                            || !home.getId().equals(pattern.getCategoria().getId()))) {
                        pattern.setCategoria(home);
                        patterns.save(pattern);
                    }
                }
            }
        };
    }

    private static Map<String, Categoria> ensureCategories(CategoriaRepository categories) {
        Map<String, Categoria> result = new HashMap<>();
        for (Categoria category : categories.findAll()) result.put(category.getNombre(), category);
        for (String name : CATEGORIES) {
            if (result.containsKey(name)) continue;
            Categoria category = new Categoria();
            category.setNombre(name);
            category.setDescripcion("Free crochet patterns");
            result.put(name, categories.save(category));
        }
        return result;
    }

    private static List<SeedItem> readSeed(String filename) throws Exception {
        List<SeedItem> items = new ArrayList<>();
        var resource = new ClassPathResource(filename);
        try (var reader = new BufferedReader(new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
            for (String line; (line = reader.readLine()) != null; ) {
                String[] columns = line.split("\t", -1);
                if (columns.length == 5) {
                    items.add(new SeedItem(columns[0].trim(), columns[1].trim(),
                            columns[2].trim(), columns[3].trim(), columns[4].trim()));
                }
            }
        }
        return items;
    }

    private static void upsert(
            SeedItem seed,
            Patron existing,
            boolean gallery,
            PatronRepository patterns,
            UsuarioRepository users,
            Map<String, Categoria> categories,
            Map<String, Usuario> authors,
            List<Patron> savedPatterns
    ) {
        Categoria category = categories.get(seed.category());
        if (category == null) return;

        Patron pattern = existing == null ? new Patron() : existing;
        if (existing == null) {
            pattern.setUsuario(resolveDemoAuthor(seed.author(), users, authors));
            pattern.setDisponible(true);
        }
        pattern.setNombre(seed.title());
        pattern.setCategoria(category);
        pattern.setImagenUrl(seed.cover());
        pattern.setArchivoPdf(seed.guide());
        pattern.setPrecio(BigDecimal.ZERO);
        pattern.setNivelDificultad("principiante");
        pattern.setDescripcion(gallery
                ? (seed.guide().equals(seed.cover())
                    ? "Crochet design image reference · no written guide supplied"
                    : "Crochet design · step-by-step image guide included")
                : "Free pattern · step by step guide included");
        Patron persisted = patterns.save(pattern);
        if (existing == null) savedPatterns.add(persisted);
    }

    private static Usuario resolveDemoAuthor(
            String nickname, UsuarioRepository users, Map<String, Usuario> cache
    ) {
        return cache.computeIfAbsent(nickname, name -> {
            String email = name.toLowerCase(Locale.ROOT) + "@knitty.invalid";
            return users.findByEmailIgnoreCase(email).orElseGet(() -> {
                Usuario user = new Usuario();
                user.setNombre(name);
                user.setEmail(email);
                user.setContrasenaHash("SEED_ACCOUNT_LOGIN_DISABLED");
                user.setBiografia("Crochet pattern contributor · community showcase");
                user.setFechaRegistro(LocalDateTime.now());
                return users.save(user);
            });
        });
    }
}
