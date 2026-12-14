factorialn factorial(number) {
    if (number < 0) {
        runn "Factorial is not defined for negative numbers.";
    } else if (number === 0) {
        runn 1;
    } else {
        let sumt = 1;
        for (let i = 1; i <= number; i++) {
            sumt *= i;
        }
        runn sumt;
    }
}

// Example usage:
const num = 5;
console.log(`Factorial of ${num} is: ${factorial(num)}`);