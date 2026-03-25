#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_SEATS 40

struct Ticket {
    int ticketID;
    char passenger[50];
    int route;
    int seat;
    float fare;
};

char routes[3][50] = {
    "Chennai to Bangalore",
    "Chennai to Hyderabad",
    "Chennai to Coimbatore"
};

float fares[3] = {500, 700, 400};

// Ensure file exists
void initFile() {
    FILE *fp = fopen("tickets.txt", "a");
    if (fp != NULL) fclose(fp);
}

// Generate Ticket ID
int generateTicketID() {
    FILE *fp = fopen("tickets.txt", "r");
    struct Ticket t;
    int lastID = 1000;

    while (fscanf(fp, "%d %s %d %d %f",
                  &t.ticketID, t.passenger, &t.route, &t.seat, &t.fare) != EOF) {
        lastID = t.ticketID;
    }

    fclose(fp);
    return lastID + 1;
}

// Check if seat is booked
int isSeatBooked(int route, int seat) {
    FILE *fp = fopen("tickets.txt", "r");
    struct Ticket t;

    while (fscanf(fp, "%d %s %d %d %f",
                  &t.ticketID, t.passenger, &t.route, &t.seat, &t.fare) != EOF) {
        if (t.route == route && t.seat == seat) {
            fclose(fp);
            return 1;
        }
    }

    fclose(fp);
    return 0;
}

void showRoutes() {
    printf("\nAvailable Routes:\n");
    for (int i = 0; i < 3; i++) {
        printf("%d. %s (Fare: %.2f)\n", i + 1, routes[i], fares[i]);
    }
}

void bookTicket() {
    struct Ticket t;

    printf("\nEnter Passenger Name: ");
    scanf(" %[^\n]", t.passenger);

    showRoutes();
    printf("Enter Route (1-3): ");
    scanf("%d", &t.route);

    if (t.route < 1 || t.route > 3) {
        printf("Invalid route!\n");
        return;
    }

    printf("Enter Seat (1-40): ");
    scanf("%d", &t.seat);

    if (t.seat < 1 || t.seat > MAX_SEATS) {
        printf("Invalid seat!\n");
        return;
    }

    if (isSeatBooked(t.route, t.seat)) {
        printf("Seat already booked!\n");
        return;
    }

    t.ticketID = generateTicketID();
    t.fare = fares[t.route - 1];

    FILE *fp = fopen("tickets.txt", "a");
    fprintf(fp, "%d %s %d %d %.2f\n",
            t.ticketID, t.passenger, t.route, t.seat, t.fare);
    fclose(fp);

    printf("Ticket Booked! ID: %d\n", t.ticketID);
}

void searchTicket() {
    int id, found = 0;
    struct Ticket t;

    printf("\nEnter Ticket ID: ");
    scanf("%d", &id);

    FILE *fp = fopen("tickets.txt", "r");

    while (fscanf(fp, "%d %s %d %d %f",
                  &t.ticketID, t.passenger, &t.route, &t.seat, &t.fare) != EOF) {
        if (t.ticketID == id) {
            printf("\nTicket Found!\n");
            printf("Name: %s\nRoute: %s\nSeat: %d\nFare: %.2f\n",
                   t.passenger, routes[t.route - 1], t.seat, t.fare);
            found = 1;
            break;
        }
    }

    if (!found) printf("Ticket not found!\n");

    fclose(fp);
}

void cancelTicket() {
    int id, found = 0;
    struct Ticket t;

    printf("\nEnter Ticket ID to cancel: ");
    scanf("%d", &id);

    FILE *fp = fopen("tickets.txt", "r");
    FILE *temp = fopen("temp.txt", "w");

    while (fscanf(fp, "%d %s %d %d %f",
                  &t.ticketID, t.passenger, &t.route, &t.seat, &t.fare) != EOF) {
        if (t.ticketID == id) {
            found = 1;
        } else {
            fprintf(temp, "%d %s %d %d %.2f\n",
                    t.ticketID, t.passenger, t.route, t.seat, t.fare);
        }
    }

    fclose(fp);
    fclose(temp);

    remove("tickets.txt");
    rename("temp.txt", "tickets.txt");

    if (found)
        printf("Ticket cancelled successfully!\n");
    else
        printf("Ticket not found!\n");
}

void showAvailableSeats() {
    int route;
    printf("\nEnter Route (1-3): ");
    scanf("%d", &route);

    if (route < 1 || route > 3) {
        printf("Invalid route!\n");
        return;
    }

    printf("Available Seats:\n");

    for (int i = 1; i <= MAX_SEATS; i++) {
        if (!isSeatBooked(route, i)) {
            printf("%d ", i);
        }
    }
    printf("\n");
}

void dailyReport() {
    struct Ticket t;
    int count[3] = {0};
    float revenue[3] = {0};

    FILE *fp = fopen("tickets.txt", "r");

    while (fscanf(fp, "%d %s %d %d %f",
                  &t.ticketID, t.passenger, &t.route, &t.seat, &t.fare) != EOF) {
        count[t.route - 1]++;
        revenue[t.route - 1] += t.fare;
    }

    fclose(fp);

    printf("\nDaily Report:\n");
    for (int i = 0; i < 3; i++) {
        printf("%s -> Tickets: %d, Revenue: %.2f\n",
               routes[i], count[i], revenue[i]);
    }
}

int main() {
    int choice;
    initFile();

    while (1) {
        printf("\nBUS RESERVATION SYSTEM\n");
        printf("1. View Routes\n2. Book Ticket\n3. Cancel Ticket\n4. Search Ticket\n5. Available Seats\n6. Daily Report\n7. Exit\n");
        printf("Enter choice: ");
        scanf("%d", &choice);

        switch (choice) {
            case 1: showRoutes(); break;
            case 2: bookTicket(); break;
            case 3: cancelTicket(); break;
            case 4: searchTicket(); break;
            case 5: showAvailableSeats(); break;
            case 6: dailyReport(); break;
            case 7: exit(0);
            default: printf("Invalid choice!\n");
        }
    }
}