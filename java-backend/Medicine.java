import java.time.LocalDate;

public class Medicine {
    int id;
    String name;
    int quantity;
    LocalDate expiryDate;
    String hospital;

    public Medicine(int id, String name, int quantity,
                    LocalDate expiryDate, String hospital) {
        this.id = id;
        this.name = name;
        this.quantity = quantity;
        this.expiryDate = expiryDate;
        this.hospital = hospital;
    }

    public void display() {
        System.out.println("ID: " + id);
        System.out.println("Medicine: " + name);
        System.out.println("Quantity: " + quantity);
        System.out.println("Expiry Date: " + expiryDate);
        System.out.println("Hospital: " + hospital);
        System.out.println("-------------------------");
    }
}
