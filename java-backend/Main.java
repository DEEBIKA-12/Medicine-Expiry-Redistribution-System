
import java.util.Scanner;
import java.time.LocalDate;

public class Main {

    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);
        Service service = new Service();

        int choice;

        do {
            System.out.println("\n===== MEDICINE EXPIRY ALERT & REDISTRIBUTION SYSTEM =====");
            System.out.println("1. Add Medicine");
            System.out.println("2. View Medicines");
            System.out.println("3. Expiry Alert");
            System.out.println("4. Redistribution");
            System.out.println("5. Update Quantity");
            System.out.println("6. Exit");

            System.out.print("Enter your choice: ");
            choice = sc.nextInt();

            switch (choice) {

                case 1:
                    System.out.print("Enter Medicine ID: ");
                    int id = sc.nextInt();
                    sc.nextLine();

                    System.out.print("Enter Medicine Name: ");
                    String name = sc.nextLine();

                    System.out.print("Enter Quantity: ");
                    int quantity = sc.nextInt();
                    sc.nextLine();

                    System.out.print("Enter Expiry Date (YYYY-MM-DD): ");
                    LocalDate date = LocalDate.parse(sc.nextLine());

                    System.out.print("Enter Hospital Name: ");
                    String hospital = sc.nextLine();

                    Medicine medicine = new Medicine(
                        id, name, quantity, date, hospital
                    );

                    service.addMedicine(medicine);
                    break;

                case 2:
                    service.viewMedicines();
                    break;

                case 3:
                    service.expiryAlert();
                    break;

                case 4:
                    service.redistribution();
                    break;

                case 5:
                    System.out.print("Enter Medicine ID: ");
                    int updateId = sc.nextInt();

                    System.out.print("Enter New Quantity: ");
                    int newQuantity = sc.nextInt();

                    service.updateQuantity(updateId, newQuantity);
                    break;

                case 6:
                    System.out.println("Thank you!");
                    break;

                default:
                    System.out.println("Invalid choice!");
            }

        } while (choice != 6);

        sc.close();
    }
}
