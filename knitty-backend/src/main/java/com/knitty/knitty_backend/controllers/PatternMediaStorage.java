package com.knitty.knitty_backend.controllers;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.net.URI;
import java.nio.file.*;
import java.util.*;

@Component
public class PatternMediaStorage {
    private final Path directory;
    public PatternMediaStorage(@Value("${knitty.upload-dir:./uploads}") String path) {
        this.directory = Paths.get(path).toAbsolutePath().normalize();
        try { Files.createDirectories(directory); }
        catch (IOException e) { throw new IllegalStateException("Cannot create pattern upload directory", e); }
    }
    public void validateImage(MultipartFile file) { validate(file, false); }
    public void validateGuide(MultipartFile file) { validate(file, true); }

    private void validate(MultipartFile file, boolean guide) {
        if (file == null || file.isEmpty() || file.getSize() > (guide ? 25L : 5L)*1024*1024)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Archivo vacío o demasiado grande");
        String ext=extension(file.getOriginalFilename());
        if (!Set.of(".png", ".jpg", ".jpeg", ".webp").contains(ext) && !(guide && ".pdf".equals(ext)))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Solo PDF, JPG, PNG o WebP");
        try {
            byte[] head = Arrays.copyOf(file.getInputStream().readNBytes(12),12);
            boolean ok = switch(ext) {
                case ".pdf" -> head[0]=='%' && head[1]=='P' && head[2]=='D' && head[3]=='F';
                case ".png" -> (head[0]&255)==137 && head[1]=='P' && head[2]=='N' && head[3]=='G';
                case ".jpg", ".jpeg" -> (head[0]&255)==255 && (head[1]&255)==216;
                case ".webp" -> head[0]=='R' && head[1]=='I' && head[8]=='W' && head[9]=='E';
                default -> false;
            };
            if (!ok) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"El contenido del archivo no coincide con su formato");
        } catch (IOException e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"No se pudo leer el archivo"); }
    }

    private String extension(String name) {
        String n = name==null ? "" : name.toLowerCase(Locale.ROOT);
        return n.contains(".") ? n.substring(n.lastIndexOf('.')) : "";
    }

    public void validateLink(String url) {
        try {
            URI uri=URI.create(url.trim());
            if (!Set.of("https","http").contains(uri.getScheme()) || uri.getHost()==null || uri.getUserInfo()!=null)
                throw new IllegalArgumentException();
            if (url.length()>500) throw new IllegalArgumentException();
        } catch (Exception ex) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Enlace de guía no válido"); }
    }

    public String save(MultipartFile file, boolean image) throws IOException {
        validate(file, !image);
        Files.createDirectories(directory);
        String filename=UUID.randomUUID()+extension(file.getOriginalFilename());
        Path target=directory.resolve(filename);
        try (var stream=file.getInputStream()) { Files.copy(stream,target,StandardCopyOption.REPLACE_EXISTING); }
        return "/uploads/"+filename;
    }

    public Path directory() { return directory; }
}
