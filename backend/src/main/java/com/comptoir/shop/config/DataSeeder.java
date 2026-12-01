package com.comptoir.shop.config;

import com.comptoir.shop.entity.Category;
import com.comptoir.shop.entity.Product;
import com.comptoir.shop.entity.Role;
import com.comptoir.shop.entity.User;
import com.comptoir.shop.repository.CategoryRepository;
import com.comptoir.shop.repository.ProductRepository;
import com.comptoir.shop.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

/** Insere des donnees de demonstration non sensibles si la base est vide. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean enabled;

    public DataSeeder(UserRepository userRepository, CategoryRepository categoryRepository,
                      ProductRepository productRepository, PasswordEncoder passwordEncoder,
                      @Value("${app.seed.enabled:true}") boolean enabled) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
        this.enabled = enabled;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled) return;
        if (userRepository.count() == 0) {
            userRepository.save(new User("Administrateur Comptoir", "admin@comptoir.tn", passwordEncoder.encode("Admin1234"), Role.ADMIN));
            User client = new User("Client Démo", "client@comptoir.tn", passwordEncoder.encode("Client1234"), Role.CLIENT);
            client.setPhone("20 123 456");
            client.setAddress("12 rue de Marseille");
            userRepository.save(client);
            log.info("Comptes de démo créés : admin@comptoir.tn / Admin1234 et client@comptoir.tn / Client1234");
        }
        if (categoryRepository.count() > 0) return;

        Map<String, Category> c = new HashMap<>();
        c.put("audio", categoryRepository.save(new Category("Audio", "audio", "Casques, enceintes et écouteurs")));
        c.put("maison", categoryRepository.save(new Category("Maison", "maison", "Objets et petit electromenager")));
        c.put("bureau", categoryRepository.save(new Category("Bureau", "bureau", "Papeterie et accessoires de travail")));
        c.put("sport", categoryRepository.save(new Category("Sport", "sport", "Équipement pour bouger")));
        c.put("beaute", categoryRepository.save(new Category("Beauté", "beaute", "Soins naturels")));

        p("AUD-001", "Casque Studio sans fil", "Réduction de bruit active, 40 h d'autonomie, coussinets en mousse à mémoire de forme.", "289.000", 14, 5, c.get("audio"));
        p("AUD-002", "Écouteurs Pulse", "Écouteurs intra-auriculaires Bluetooth 5.3, boîtier de charge compact.", "119.900", 32, 8, c.get("audio"));
        p("AUD-003", "Enceinte Galet", "Enceinte portable étanche IPX7, son à 360 degrés.", "159.000", 3, 5, c.get("audio"));
        p("AUD-004", "Platine vinyle Arc", "Entraînement par courroie, préampli intégré, sortie Bluetooth.", "649.000", 6, 2, c.get("audio"));
        p("MAI-001", "Lampe Dune", "Lampe de table en céramique émaillée, lumière chaude 2700 K.", "98.500", 22, 5, c.get("maison"));
        p("MAI-002", "Bouilloire Cuivre 1,7 L", "Thermostat réglable de 40 à 100 °C, maintien au chaud.", "134.000", 0, 4, c.get("maison"));
        p("MAI-003", "Plaid en laine", "Laine mérinos tissée à Kairouan, 130 × 170 cm.", "175.000", 9, 3, c.get("maison"));
        p("MAI-004", "Set de 4 tasses Sahel", "Grès artisanal de Nabeul, passe au lave-vaisselle.", "64.000", 40, 10, c.get("maison"));
        p("BUR-001", "Carnet pointillé A5", "192 pages, papier 120 g, couverture lin.", "24.900", 120, 20, c.get("bureau"));
        p("BUR-002", "Stylo plume Atlas", "Plume acier fine, corps en laiton brossé.", "79.000", 4, 6, c.get("bureau"));
        p("BUR-003", "Support ordinateur Chêne", "Bois massif huilé, hauteur ergonomique +12 cm.", "145.000", 17, 5, c.get("bureau"));
        p("BUR-004", "Lampe de bureau Axe", "Bras articulé, variateur tactile, port USB-C.", "189.000", 11, 4, c.get("bureau"));
        p("SPO-001", "Tapis de yoga liège", "Liège naturel et caoutchouc, 4 mm, antidérapant.", "112.000", 25, 6, c.get("sport"));
        p("SPO-002", "Gourde isotherme 750 ml", "Acier inoxydable double paroi, 24 h froid / 12 h chaud.", "49.900", 58, 15, c.get("sport"));
        p("SPO-003", "Corde à sauter lestée", "Poignées 250 g, câble acier gainé réglable.", "39.000", 2, 5, c.get("sport"));
        p("BEA-001", "Huile de figue de Barbarie", "Pressée à froid, 30 ml, flacon en verre ambré.", "88.000", 30, 8, c.get("beaute"));
        p("BEA-002", "Savon à l'huile d'olive", "Saponifié à froid, sans parfum, 120 g.", "12.500", 200, 30, c.get("beaute"));
        p("BEA-003", "Eau de fleur d'oranger", "Distillée au Cap Bon, 250 ml.", "18.000", 7, 10, c.get("beaute"));
        log.info("Catalogue de démo créé : {} produits", productRepository.count());
    }

    private void p(String sku, String name, String desc, String price, int stock, int threshold, Category category) {
        Product p = new Product();
        p.setSku(sku);
        p.setName(name);
        p.setDescription(desc);
        p.setPrice(new BigDecimal(price));
        p.setStock(stock);
        p.setAlertThreshold(threshold);
        p.setCategory(category);
        productRepository.save(p);
    }
}
