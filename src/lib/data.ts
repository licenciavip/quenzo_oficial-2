
import type { Transaction, Category } from "@/types";

export const mockTransactions: Omit<Transaction, 'id' | 'createdAt'>[] = [
    {
      "accountId": "default",
      "amount": 1500,
      "type": "income",
      "category": "income/fixed_salary",
      "date": new Date("2024-07-15"),
      "notes": "Salario Quincenal"
    },
    {
      "accountId": "default",
      "amount": 50.75,
      "type": "expense",
      "category": "food/supermarket",
      "date": new Date("2024-07-16"),
      "notes": "Compras en Wong"
    },
    {
      "accountId": "default",
      "amount": 25.50,
      "type": "expense",
      "category": "food/restaurant",
      "date": new Date("2024-07-17"),
      "notes": "Almuerzo en Chilis"
    },
    {
      "accountId": "default",
      "amount": 100,
      "type": "expense",
      "category": "transport/gasoline",
      "date": new Date("2024-07-18"),
      "notes": "Gasolina Repsol"
    },
    {
      "accountId": "default",
      "amount": 300,
      "type": "income",
      "category": "freelance/services",
      "date": new Date("2024-07-19"),
      "notes": "Diseño de logo"
    },
    {
      "accountId": "default",
      "amount": 75,
      "type": "expense",
      "category": "entertainment/cinema",
      "date": new Date("2024-07-20"),
      "notes": "Entradas para el cine y snacks"
    },
    {
      "accountId": "default",
      "amount": 200,
      "type": "expense",
      "category": "shopping/clothes",
      "date": new Date("2024-07-21"),
      "notes": "Polo y pantalón"
    },
    {
      "accountId": "default",
      "amount": 35.00,
      "type": "expense",
      "category": "transport/ridesharing",
      "date": new Date("2024-07-22"),
      "notes": "Uber a casa"
    },
    {
      "accountId": "default",
      "amount": 500,
      "type": "expense",
      "category": "housing/rent",
      "date": new Date("2024-08-01"),
      "notes": "Alquiler del mes"
    },
    {
      "accountId": "default",
      "amount": 80,
      "type": "expense",
      "category": "housing/internet",
      "date": new Date("2024-08-02"),
      "notes": "Recibo de internet"
    }
];
