package com.shopease.product.config;

import com.shopease.product.dto.ProductDto;
import com.shopease.product.repository.ProductRepository;
import com.shopease.product.service.ProductCatalogData;
import com.shopease.product.service.ProductCatalogSupplement;
import com.shopease.product.service.ProductService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

@Component
public class ProductCatalogSeeder implements ApplicationRunner {

    private final ProductRepository productRepository;
    private final ProductService productService;

    public ProductCatalogSeeder(ProductRepository productRepository, ProductService productService) {
        this.productRepository = productRepository;
        this.productService = productService;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Set<String> existingSkus = new HashSet<>();
        for (ProductDto existing : productService.listProducts(true)) {
            if (existing.sku != null && !existing.sku.isBlank()) {
                existingSkus.add(existing.sku);
            }
        }

        for (ProductDto dto : Stream.concat(ProductCatalogData.products().stream(), ProductCatalogSupplement.products().stream()).toList()) {
            if (!existingSkus.contains(dto.sku)) {
                productService.createProduct(dto);
            }
        }

        enforcePinnedCategoryImages();
    }

    private void enforcePinnedCategoryImages() {
        Map<String, List<String>> pinnedImagesBySku = new LinkedHashMap<>();
        pinnedImagesBySku.put("SHOP-LAPTOPS-1501", List.of("/products/laptops/asus1.jpg", "/products/laptops/asus2.jpg", "/products/laptops/asus3.jpg"));
        pinnedImagesBySku.put("SHOP-LAPTOPS-1502", List.of("/products/laptops/dell1.jpg", "/products/laptops/dell2.jpg", "/products/laptops/dell3.jpg"));
        pinnedImagesBySku.put("SHOP-LAPTOPS-1503", List.of("/products/laptops/hp1.jpg", "/products/laptops/hp2.jpg", "/products/laptops/hp3.jpg"));
        pinnedImagesBySku.put("SHOP-LAPTOPS-1504", List.of("/products/laptops/lenovo1.jpg", "/products/laptops/lenovo2.jpg", "/products/laptops/lenovo3.jpg"));
        pinnedImagesBySku.put("SHOP-LAPTOPS-1505", List.of("/products/laptops/acer1.jpg", "/products/laptops/acer2.jpg", "/products/laptops/acer3.jpg"));
        pinnedImagesBySku.put("SHOP-BOOKS-801", List.of("/products/books/alc1.jpg", "/products/books/alc2.jpg"));
        pinnedImagesBySku.put("SHOP-BOOKS-802", List.of("/products/books/science1.jpg", "/products/books/science2.jpg"));
        pinnedImagesBySku.put("SHOP-BOOKS-803", List.of("/products/books/atom1.jpg", "/products/books/atom2.jpg"));
        pinnedImagesBySku.put("SHOP-BOOKS-804", List.of("/products/books/wing1.jpg", "/products/books/wing2.jpg"));
        pinnedImagesBySku.put("SHOP-BOOKS-805", List.of("/products/books/rich1.jpg", "/products/books/rich2.jpg"));
        pinnedImagesBySku.put("SHOP-MOBILES-1401", List.of("/products/mobiles/iphone1.jpg", "/products/mobiles/iphone2.jpg", "/products/mobiles/iphone3.jpg"));
        pinnedImagesBySku.put("SHOP-MOBILES-1402", List.of("/products/mobiles/sam1.jpg", "/products/mobiles/sam2.jpg", "/products/mobiles/sam3.jpg"));
        pinnedImagesBySku.put("SHOP-MOBILES-1403", List.of("/products/mobiles/oneplus1.jpg", "/products/mobiles/oneplus2.jpg", "/products/mobiles/oneplus3.jpg"));
        pinnedImagesBySku.put("SHOP-MOBILES-1404", List.of("/products/mobiles/redmi1.jpg", "/products/mobiles/redmi2.jpg", "/products/mobiles/redmi3.jpg"));
        pinnedImagesBySku.put("SHOP-MOBILES-1405", List.of("/products/mobiles/vivo1.jpg", "/products/mobiles/vivo2.jpg", "/products/mobiles/vivo3.jpg"));
        pinnedImagesBySku.put("SHOP-JEWELRY-1601", List.of("/products/jewelry/tanshiq1.jpg", "/products/jewelry/tanshiq2.jpg"));
        pinnedImagesBySku.put("SHOP-JEWELRY-1602", List.of("/products/jewelry/kalyan1.jpg", "/products/jewelry/kalyan2.jpg"));
        pinnedImagesBySku.put("SHOP-JEWELRY-1603", List.of("/products/jewelry/carat1.jpg", "/products/jewelry/carat2.jpg"));
        pinnedImagesBySku.put("SHOP-JEWELRY-1604", List.of("/products/jewelry/malabar1.jpg", "/products/jewelry/malabar2.jpg"));
        pinnedImagesBySku.put("SHOP-JEWELRY-1605", List.of("/products/jewelry/PC.jpg"));
        pinnedImagesBySku.put("SHOP-GROCERIES-601", List.of("/products/groceries/ashirwad.jpg", "/products/groceries/ashirwad1.jpg"));
        pinnedImagesBySku.put("SHOP-GROCERIES-602", List.of("/products/groceries/bru1.jpg", "/products/groceries/bru2.jpg"));
        pinnedImagesBySku.put("SHOP-GROCERIES-603", List.of("/products/groceries/kurkure1.jpg", "/products/groceries/kurkure2.jpg"));
        pinnedImagesBySku.put("SHOP-GROCERIES-604", List.of("/products/groceries/detol1.jpg", "/products/groceries/detol2.jpg"));
        pinnedImagesBySku.put("SHOP-GROCERIES-605", List.of("/products/groceries/amul1.jpg", "/products/groceries/amul2.jpg"));
        pinnedImagesBySku.put("SHOP-PET_SUPPLIES-1701", List.of("/products/pet-supplies/pedigree.jpg"));
        pinnedImagesBySku.put("SHOP-PET_SUPPLIES-1702", List.of("/products/pet-supplies/rubberBoll.jpg"));
        pinnedImagesBySku.put("SHOP-PET_SUPPLIES-1703", List.of("/products/pet-supplies/petShampoo.jpg"));
        pinnedImagesBySku.put("SHOP-PET_SUPPLIES-1704", List.of("/products/pet-supplies/petbed.jpg"));
        pinnedImagesBySku.put("SHOP-PET_SUPPLIES-1705", List.of("/products/pet-supplies/petSteelBowl.jpg"));

        // Beauty & Personal Care
        pinnedImagesBySku.put("SHOP-BEAUTY_PERSONAL_CARE-701", List.of("/products/beauty/Himalaya%20Face%20wash.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY_PERSONAL_CARE-702", List.of("/products/beauty/loreal%20Shampoo.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY_PERSONAL_CARE-703", List.of("/products/beauty/Lakme%20Matte%20Lipstick.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY_PERSONAL_CARE-704", List.of("/products/beauty/Nivea%20Body%20Mist.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY_PERSONAL_CARE-705", List.of("/products/beauty/The%20Man%20Company%20Perfume.jpg"));

        // Beauty
        pinnedImagesBySku.put("SHOP-BEAUTY-2001", List.of("/products/beauty/Himalaya%20Face%20wash.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2002", List.of("/products/beauty/cetaphil.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2003", List.of("/products/beauty/Neutrogena%20Sunscreen.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2004", List.of("/products/beauty/Mamaearth%20Moisturizer.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2005", List.of("/products/beauty/plum.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2006", List.of("/products/beauty/loreal%20Shampoo.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2007", List.of("/products/beauty/dove%20Conditioner.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2008", List.of("/products/beauty/indulekha%20hai%20oil.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2009", List.of("/products/beauty/Streax%20Hair%20Serum.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2010", List.of("/products/beauty/mamaearth%20hair%20mask.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2011", List.of("/products/beauty/Lakme%20Matte%20Lipstick.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2012", List.of("/products/beauty/Maybelline%20Fit%20Me%20Foundation.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2013", List.of("/products/beauty/Coloressence%20Kajal.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2014", List.of("/products/beauty/Faces%20Canada%20Compact.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2015", List.of("/products/beauty/L%27Oreal%20Mascara.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2016", List.of("/products/beauty/Nivea%20Body%20Mist.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2017", List.of("/products/beauty/The%20Man%20Company%20Perfume.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2018", List.of("/products/beauty/engage%20deodrant.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2019", List.of("/products/beauty/park%20avanue.jpg"));
        pinnedImagesBySku.put("SHOP-BEAUTY-2020", List.of("/products/beauty/Yardley%20Roll-On.jpg"));

        // Sports
        pinnedImagesBySku.put("SHOP-SPORTS-3001", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3002", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3003", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3004", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3005", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3011", List.of("/src/assets/Category/subcat/sportswear.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3012", List.of("/src/assets/Category/subcat/sportswear.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3013", List.of("/src/assets/Category/subcat/sportswear.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3014", List.of("/src/assets/Category/subcat/sportswear.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3015", List.of("/src/assets/Category/subcat/sportswear.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3021", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3022", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3023", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3024", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3025", List.of("/src/assets/sports.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3031", List.of("/src/assets/Category/subcat/sportswatch.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3032", List.of("/src/assets/Category/subcat/sportswatch.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3033", List.of("/src/assets/Category/subcat/sportswatch.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3034", List.of("/src/assets/Category/subcat/sportswatch.jpg"));
        pinnedImagesBySku.put("SHOP-SPORTS-3035", List.of("/src/assets/Category/subcat/sportswatch.jpg"));

        // Toys & Games
        pinnedImagesBySku.put("SHOP-TOYS_GAMES-1901", List.of("/products/toys-games/LEGO%20Classic%20Creative%20Brick%20Box.jpg"));
        pinnedImagesBySku.put("SHOP-TOYS_GAMES-1902", List.of("/products/toys-games/Hasbro%20Monopoly%20Classic.jpg"));
        pinnedImagesBySku.put("SHOP-TOYS_GAMES-1903", List.of("/products/toys-games/Marvel%20Avengers%20Action%20Figure%20Set.jpg"));
        pinnedImagesBySku.put("SHOP-TOYS_GAMES-1904", List.of("/products/toys-games/Ravensburger%201000%20Piece%20Jigsaw%20Puzzle.jpg"));
        pinnedImagesBySku.put("SHOP-TOYS_GAMES-1905", List.of("/products/toys-games/Nerf%20Elite%20Blaster.jpg"));

        // Electronics Subcategories
        pinnedImagesBySku.put("SHOP-ELECTRONICS-101", List.of("/products/electronics/boat.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-102", List.of("/products/mobiles/sam1.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-103", List.of("/products/electronics/smart.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-104", List.of("/products/laptops/lenovo1.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-105", List.of("/products/electronics/interface.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-126", List.of("/products/electronics/boat.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-127", List.of("/products/electronics/senhessier.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-128", List.of("/products/electronics/jbl.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-129", List.of("/products/electronics/microphone.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-130", List.of("/products/electronics/interface.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-106", List.of("/products/electronics/canon.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-107", List.of("/products/electronics/sony.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-108", List.of("/products/electronics/gopro.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-109", List.of("/products/electronics/webcam.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-110", List.of("/products/electronics/lens.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-111", List.of("/products/electronics/mouse.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-112", List.of("/products/electronics/keyboard.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-113", List.of("/products/electronics/monitor.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-114", List.of("/products/electronics/headset.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-115", List.of("/products/electronics/chair.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-116", List.of("/products/electronics/smartSpeaker.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-117", List.of("/products/electronics/bulb.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-118", List.of("/products/electronics/thermostat.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-119", List.of("/products/electronics/locker.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-120", List.of("/products/electronics/smart.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-121", List.of("/products/electronics/phoneStand.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-122", List.of("/products/electronics/laptopstand.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-123", List.of("/products/electronics/usbhub.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-124", List.of("/products/electronics/organizer.jpg"));
        pinnedImagesBySku.put("SHOP-ELECTRONICS-125", List.of("/products/electronics/lamp.jpg"));

        // Fashion Subcategories
        pinnedImagesBySku.put("SHOP-FASHION-205", List.of("/products/fashion/belt.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-206", List.of("/products/fashion/roadster.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-207", List.of("/products/fashion/levismens.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-208", List.of("/products/fashion/allenSolly.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-209", List.of("/products/fashion/peterengland.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-210", List.of("/products/fashion/Adidas%20Men%20Track%20Jacket.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-211", List.of("/products/fashion/printed%20kurtis.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-212", List.of("/products/fashion/floral%20maxi%20dress.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-213", List.of("/products/fashion/jeansWomens.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-214", List.of("/products/fashion/tunic.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-215", List.of("/products/fashion/wraptop.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-216", List.of("/products/fashion/kidsTshirt.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-217", List.of("/products/fashion/denimShorts.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-218", List.of("/products/fashion/kidsSweatshirt.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-219", List.of("/products/fashion/kidspartydress.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-220", List.of("/products/fashion/kidsUniform.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-221", List.of("/products/fashion/nike.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-222", List.of("/products/fashion/adidasShoes.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-223", List.of("/products/fashion/BataSandals.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-224", List.of("/products/fashion/lofars.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-225", List.of("/products/fashion/crocs.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-226", List.of("/products/fashion/belt.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-227", List.of("/products/fashion/wallet.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-228", List.of("/products/fashion/handbag.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-229", List.of("/products/fashion/cap.jpg"));
        pinnedImagesBySku.put("SHOP-FASHION-230", List.of("/products/fashion/sunglasses.jpg"));

        // Watches Subcategories
        pinnedImagesBySku.put("SHOP-WATCHES-1801", List.of("/products/watches/FossilMens.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1802", List.of("/products/watches/titanMens.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1803", List.of("/products/watches/casioMens.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1804", List.of("/products/watches/tommy.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1805", List.of("/products/watches/casioEdifice.jpg"));

        pinnedImagesBySku.put("SHOP-WATCHES-1806", List.of("/products/watches/TitanRaga.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1807", List.of("/products/watches/Fossil%20Jacqueline.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1808", List.of("/products/watches/Michael%20Kors%20Parker.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1809", List.of("/products/watches/Sonata%20Poise.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1810", List.of("/products/watches/Daniel%20Wellington.jpg"));

        pinnedImagesBySku.put("SHOP-WATCHES-1811", List.of("/products/watches/apple.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1812", List.of("/products/watches/samsung.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1813", List.of("/products/watches/noise.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1814", List.of("/products/watches/boat%20Lunar.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1815", List.of("/products/watches/fireBoult.jpg"));

        pinnedImagesBySku.put("SHOP-WATCHES-1816", List.of("/products/watches/Garmin%20Forerunner.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1817", List.of("/products/watches/Amazfit%20Bip%205.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1818", List.of("/products/watches/fitbit.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1819", List.of("/products/watches/Fastrack%20Reflex%20Play.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1820", List.of("/products/watches/Huawei%20Band%209.jpg"));

        pinnedImagesBySku.put("SHOP-WATCHES-1821", List.of("/products/watches/disney%20Micky.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1822", List.of("/products/watches/marvel.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1823", List.of("/products/watches/barbie.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1824", List.of("/products/watches/sonic.jpg"));
        pinnedImagesBySku.put("SHOP-WATCHES-1825", List.of("/products/watches/unicorn.jpg"));

        // Home & Kitchen - Kitchen
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1901", List.of("/products/homes%20&%20kitchen/prestige.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1902", List.of("/products/homes%20&%20kitchen/pigeon.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1903", List.of("/products/homes%20&%20kitchen/Borosil%20Glass%20Storage%20Set.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1904", List.of("/products/homes%20&%20kitchen/Milton%20Thermosteel%20Flask.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1905", List.of("/products/homes%20&%20kitchen/Philips%20Mixer%20Grinder.jpg"));

        // Home & Kitchen - Furniture
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1906", List.of("/products/homes%20&%20kitchen/king%20size%20bed.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1907", List.of("/products/homes%20&%20kitchen/3%20sofa%20set.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1908", List.of("/products/homes%20&%20kitchen/Nilkamal%20Storage%20Cabinet.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1909", List.of("/products/homes%20&%20kitchen/Urban%20Ladder%20Center%20Table.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1910", List.of("/products/homes%20&%20kitchen/study%20chair.jpg"));

        // Home & Kitchen - Home Decor
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1911", List.of("/products/homes%20&%20kitchen/Wipro%20Smart%20LED%20Lamp.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1912", List.of("/products/homes%20&%20kitchen/Chumbak%20Wall%20Frame%20Set.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1913", List.of("/products/homes%20&%20kitchen/Portico%20Printed%20Curtains.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1914", List.of("/products/homes%20&%20kitchen/IKEA%20Anti-Slip%20Rug.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1915", List.of("/products/homes%20&%20kitchen/Home%20Centre%20Wall%20Clock.jpg"));

        // Home & Kitchen - Storage
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1916", List.of("/products/homes%20&%20kitchen/Cello%20Glass%20Jar%20Set.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1917", List.of("/products/homes%20&%20kitchen/Milton%20Lunch%20Box.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1918", List.of("/products/homes%20&%20kitchen/Nayasa%20Storage%20Boxes.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1919", List.of("/products/homes%20&%20kitchen/Amazon%20Basics%20Organizers.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1920", List.of("/products/homes%20&%20kitchen/Kitchen%20Drawer%20Organizer.jpg"));

        // Home & Kitchen - Lighting
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1921", List.of("/products/homes%20&%20kitchen/Philips%20LED%20Bulb.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1922", List.of("/products/homes%20&%20kitchen/Havells%20Table%20Lamp.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1923", List.of("/products/homes%20&%20kitchen/Crompton%20Pendant%20Light.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1924", List.of("/products/homes%20&%20kitchen/Syska%20Night%20Lamp.jpg"));
        pinnedImagesBySku.put("SHOP-HOME_KITCHEN-1925", List.of("/products/homes%20&%20kitchen/Wipro%20Decorative%20Lantern.jpg"));

        Map<String, String> subcategoryOverrides = new LinkedHashMap<>();
        subcategoryOverrides.put("SHOP-FASHION-205", "Formal Wear");

        for (ProductDto product : productService.listProducts(true)) {
            List<String> pinnedImages = pinnedImagesBySku.get(product.sku);
            String overriddenSubcategory = subcategoryOverrides.get(product.sku);
            if (pinnedImages == null) {
                if (overriddenSubcategory == null) {
                    continue;
                }
            }

            boolean needsUpdate = false;

            if (pinnedImages != null && !pinnedImages.equals(product.images)) {
                product.images = pinnedImages;
                needsUpdate = true;
            }

            if (overriddenSubcategory != null && !overriddenSubcategory.equals(product.subcategory)) {
                product.subcategory = overriddenSubcategory;
                needsUpdate = true;
            }

            if (needsUpdate) {
                productService.updateProduct(product.id, product);
            }
        }
    }
}
