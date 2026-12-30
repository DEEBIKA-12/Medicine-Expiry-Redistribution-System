import java.util.ArrayList;
import java.time.LocalDate;

public class Service {

    ArrayList<Medicine> medicines = new ArrayList<>();

    // Add medicine
    public void addMedicine(Medicine medicine) {
        medicines.add(medicine);
        System.out.println("Medicine added successfully!");
    }

    // View all medicines
    public void viewMedicines() {
        if (medicines.isEmpty()) {
            System.out.println("No medicines available");
            return;
        }

        for (Medicine m : medicines) {
            m.display();
        }
    }

    // Check expiry alert
    public void expiryAlert() {
        LocalDate today = LocalDate.now();

        for (Medicine m : medicines) {
            if (!m.expiryDate.isAfter(today)) {
                System.out.println(m.name + " - EXPIRED");
            }
            else if (!m.expiryDate.isAfter(today.plusDays(30))) {
                System.out.println(m.name + " - EXPIRING SOON");
            }
        }
    }

    // Medicines available for redistribution
    public void redistribution() {
        LocalDate today = LocalDate.now();

        for (Medicine m : medicines) {
            if (m.quantity > 0 &&
                m.expiryDate.isAfter(today) &&
                !m.expiryDate.isAfter(today.plusDays(30))) {

                System.out.println("Medicine: " + m.name);
                System.out.println("Quantity: " + m.quantity);
                System.out.println("Current Hospital: " + m.hospital);
                System.out.println("-------------------------");
            }
        }
    }

    // Update medicine quantity
    public void updateQuantity(int id, int quantity) {
        for (Medicine m : medicines) {
            if (m.id == id) {
                m.quantity = quantity;
                System.out.println("Quantity updated successfully!");
                return;
            }
        }

        System.out.println("Medicine not found!");
    }
}
