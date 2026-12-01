package com.comptoir.shop.service;

import com.comptoir.shop.dto.CatalogDtos.CategoryDto;
import com.comptoir.shop.dto.CatalogDtos.CategoryRequest;
import com.comptoir.shop.entity.Category;
import com.comptoir.shop.exception.ApiException;
import com.comptoir.shop.repository.CategoryRepository;
import com.comptoir.shop.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> findAll() {
        return categoryRepository.findAll(Sort.by("name")).stream()
                .map(c -> CategoryDto.from(c, productRepository.countByCategoryIdAndActiveTrue(c.getId())))
                .toList();
    }

    @Transactional
    public CategoryDto create(CategoryRequest req) {
        if (categoryRepository.existsByNameIgnoreCase(req.name().trim())) {
            throw ApiException.conflict("Cette catégorie existe déjà");
        }
        Category c = categoryRepository.save(new Category(req.name().trim(), slugify(req.name()), req.description()));
        return CategoryDto.from(c, 0);
    }

    @Transactional
    public CategoryDto update(Long id, CategoryRequest req) {
        Category c = categoryRepository.findById(id).orElseThrow(() -> ApiException.notFound("Catégorie introuvable"));
        c.setName(req.name().trim());
        c.setSlug(slugify(req.name()));
        c.setDescription(req.description());
        return CategoryDto.from(categoryRepository.save(c), productRepository.countByCategoryIdAndActiveTrue(id));
    }

    @Transactional
    public void delete(Long id) {
        Category c = categoryRepository.findById(id).orElseThrow(() -> ApiException.notFound("Catégorie introuvable"));
        if (productRepository.countByCategoryId(id) > 0) {
            throw ApiException.conflict("Impossible de supprimer une catégorie qui contient des produits");
        }
        categoryRepository.delete(c);
    }

    public static String slugify(String input) {
        String s = Normalizer.normalize(input.trim().toLowerCase(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replaceAll("[^a-z0-9]+", "-");
        return s.replaceAll("(^-|-$)", "");
    }
}
