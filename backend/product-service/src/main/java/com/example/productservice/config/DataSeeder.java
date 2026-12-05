package com.example.productservice.config;

import com.example.productservice.entity.Brand;
import com.example.productservice.entity.Category;
import com.example.productservice.entity.Product;
import com.example.productservice.entity.ProductImage;
import com.example.productservice.repository.BrandRepository;
import com.example.productservice.repository.CategoryRepository;
import com.example.productservice.repository.ProductImageRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;

    public DataSeeder(
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductRepository productRepository,
            ProductImageRepository productImageRepository) {
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() >= 5) {
            return;
        }

        Category laptopCat = getOrCreateCategory("Laptop", "Máy tính xách tay văn phòng và gaming");
        Category accessoryCat = getOrCreateCategory("Phụ kiện", "Chuột, bàn phím, tai nghe và phụ kiện");
        Category audioCat = getOrCreateCategory("Âm thanh", "Tai nghe không dây và loa Bluetooth");
        Category monitorCat = getOrCreateCategory("Màn hình", "Màn hình máy tính độ phân giải cao");
        Category storageCat = getOrCreateCategory("Lưu trữ", "Ổ cứng SSD và thiết bị lưu trữ");

        Brand dell = getOrCreateBrand("Dell", "Thương hiệu laptop và màn hình Dell");
        Brand logitech = getOrCreateBrand("Logitech", "Thiết bị ngoại vi máy tính Logitech");
        Brand sony = getOrCreateBrand("Sony", "Thiết bị âm thanh Sony");
        Brand samsung = getOrCreateBrand("Samsung", "Màn hình và ổ cứng Samsung");
        Brand keychron = getOrCreateBrand("Keychron", "Bàn phím cơ không dây Keychron");

        seedProduct("Laptop Dell Inspiron 15", new BigDecimal("15990000"), 15,
            "Laptop văn phòng Core i5, RAM 16GB, SSD 512GB", laptopCat, dell,
            "https://placehold.co/400x300/e2e8f0/1e293b?text=Dell+Inspiron+15");
        seedProduct("Tai nghe Sony WH-1000XM5", new BigDecimal("7990000"), 25,
            "Tai nghe chống ồn chủ động cao cấp", audioCat, sony,
            "https://placehold.co/400x300/e2e8f0/1e293b?text=Sony+WH-1000XM5");
        seedProduct("Chuột Logitech G102", new BigDecimal("590000"), 60,
            "Chuột gaming LED RGB 8000 DPI", accessoryCat, logitech,
            "https://placehold.co/400x300/e2e8f0/1e293b?text=Logitech+G102");
        seedProduct("Bàn phím cơ Keychron K2", new BigDecimal("1890000"), 30,
            "Bàn phím cơ Bluetooth 75% pin 4000mAh", accessoryCat, keychron,
            "https://placehold.co/400x300/e2e8f0/1e293b?text=Keychron+K2");
        seedProduct("Màn hình Samsung Odyssey 27 inch", new BigDecimal("6490000"), 12,
            "Màn hình IPS 165Hz 2K cho làm việc và giải trí", monitorCat, samsung,
            "https://placehold.co/400x300/e2e8f0/1e293b?text=Samsung+27+inch");
        seedProduct("Ổ cứng SSD Samsung 980 1TB", new BigDecimal("2150000"), 40,
            "SSD NVMe PCIe Gen 3 tốc độ đọc 3500MB/s", storageCat, samsung,
            "https://placehold.co/400x300/e2e8f0/1e293b?text=Samsung+SSD+1TB");
    }

    private Category getOrCreateCategory(String name, String description) {
        return categoryRepository.findAll().stream()
            .filter(c -> c.getName().equalsIgnoreCase(name))
            .findFirst()
            .orElseGet(() -> categoryRepository.save(new Category(null, name, description)));
    }

    private Brand getOrCreateBrand(String name, String description) {
        return brandRepository.findAll().stream()
            .filter(b -> b.getName().equalsIgnoreCase(name))
            .findFirst()
            .orElseGet(() -> brandRepository.save(new Brand(null, name, description)));
    }

    private void seedProduct(
            String name, BigDecimal price, int qty, String desc,
            Category cat, Brand brand, String imageUrl) {
        List<Product> existing = productRepository.findAll().stream()
            .filter(p -> p.getName().equalsIgnoreCase(name))
            .toList();
        if (!existing.isEmpty()) {
            return;
        }
        Product product = productRepository.save(new Product(null, name, price, qty, desc, cat, brand));
        productImageRepository.save(new ProductImage(null, imageUrl, product));
    }
}
