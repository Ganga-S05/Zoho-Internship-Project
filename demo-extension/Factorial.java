/**
 * The Factorial class provides a method to calculate the factorial of a non-negative integer.
 */
public class Factorial {

    /**
     * Calculates the factorial of a non-negative integer.
     * The factorial of n is the product of all positive integers less than or equal to n.
     * The factorial of 0 is 1.
     *
     * @param n The non-negative integer for which to calculate the factorial.
     * @return The factorial of the given integer n.
     */
    public static int factorial(int n) {
        if (n == 0) {
            return 1;
        } else {
            return n * factorial(n - 1);
        }
    }

    public static void main(String[] args) {
        int number = 5; // You can change this number to test
        int result = factorial(number);
        System.out.println("The factorial of " + number + " is " + result);
    }
}