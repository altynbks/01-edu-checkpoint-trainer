export interface Problem {
  id: number;
  title: string;
  description: string;
}

const printRuneImport = `Use z01.PrintRune to write characters to standard output.

\`\`\`go
import "github.com/01-edu/z01"
\`\`\``;

export const problems: Problem[] = [
  {
    id: 1,
    title: "only1",
    description: `Write a program that displays a 1 character on the standard output and nothing else.

${printRuneImport}

### Usage

\`\`\`console
$ go run .
1
$ go run . "a" "b"
1
$ go run . "a" "b" "c"
1
\`\`\``
  },
  {
    id: 2,
    title: "onlya",
    description: `Write a program that displays an 'a' character on the standard output and nothing else.

${printRuneImport}

### Usage

\`\`\`console
$ go run .
a
$ go run . "some text"
a
$ go run . "a" "b" "c"
a
\`\`\``
  },
  {
    id: 3,
    title: "onlyb",
    description: `Write a program that displays a 'b' character on the standard output and nothing else.

${printRuneImport}

### Usage

\`\`\`console
$ go run .
b
$ go run . "hello"
b
$ go run . 1 2 3
b
\`\`\``
  },
  {
    id: 4,
    title: "onlyf",
    description: `Write a program that displays an 'f' character on the standard output and nothing else.

${printRuneImport}

### Usage

\`\`\`console
$ go run .
f
$ go run . "test"
f
$ go run . "arg1" "arg2"
f
\`\`\``
  },
  {
    id: 5,
    title: "onlyz",
    description: `Write a program that displays a 'z' character on the standard output and nothing else.

${printRuneImport}

### Usage

\`\`\`console
$ go run .
z
$ go run . "anything"
z
$ go run . "x" "y" "z"
z
\`\`\``
  },
  {
    id: 6,
    title: "checknumber",
    description: `Write a function that takes a string as an argument and returns true if the string contains any number, otherwise return false.

### Expected function

\`\`\`go
func CheckNumber(arg string) bool {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(CheckNumber("Hello"))
	fmt.Println(CheckNumber("Hello1"))
}
\`\`\`

### Output

\`\`\`console
$ go run .
false
true
\`\`\``
  },
  {
    id: 7,
    title: "countalpha",
    description: `Write a function CountAlpha() that takes a string as an argument and returns the number of alphabetic characters in the string.

### Expected function

\`\`\`go
func CountAlpha(s string) int {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(CountAlpha("Hello world"))
	fmt.Println(CountAlpha("H e l l o"))
	fmt.Println(CountAlpha("H1e2l3l4o"))
}
\`\`\`

### Output

\`\`\`console
$ go run .
10
5
5
\`\`\``
  },
  {
    id: 8,
    title: "count-character",
    description: `Write a function that takes a string and a character as arguments and returns the number of times the character appears in the string.

- If the character is not in the string return 0.
- If the string is empty return 0.

### Expected Function

\`\`\`go
func CountChar(str string, c rune) int {
    ...
}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(CountChar("Hello World", 'l'))
	fmt.Println(CountChar("5  balloons", '5'))
	fmt.Println(CountChar("   ", ' '))
	fmt.Println(CountChar("The 7 deadly sins", '7'))
}
\`\`\`

### Output

\`\`\`console
$ go run .
3
0
3
1
\`\`\``
  },
  {
    id: 9,
    title: "printif",
    description: `Write a function that takes a string as an argument and returns the letter G followed by a newline \`\\n\` if the argument length is more or equal than 3, otherwise returns Invalid Input followed by a newline \`\\n\`.

If it's an empty string return G followed by a newline \`\\n\`.

### Expected function

\`\`\`go
func PrintIf(str string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(PrintIf("abcdefz"))
	fmt.Print(PrintIf("abc"))
	fmt.Print(PrintIf(""))
	fmt.Print(PrintIf("14"))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
G$
G$
G$
Invalid Input$
\`\`\``
  },
  {
    id: 10,
    title: "printifnot",
    description: `Write a function that takes a string and returns:
- "G\\n" if the string's length is less than 3 (including empty string).
- "Invalid Input\\n" otherwise.

### Expected function

\`\`\`go
func PrintIfNot(str string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(PrintIfNot("abcdefz"))
	fmt.Print(PrintIfNot("abc"))
	fmt.Print(PrintIfNot(""))
	fmt.Print(PrintIfNot("14"))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
Invalid Input$
Invalid Input$
G$
G$
\`\`\``
  },
  {
    id: 11,
    title: "rectperimeter",
    description: `Write a function that takes two int's as arguments, representing the length of width and height of a rectangle and returning the perimeter of the rectangle.

If one of the arguments is negative it should return -1.

### Expected function

\`\`\`go
func RectPerimeter(w, h int) int {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(RectPerimeter(10, 2))
	fmt.Println(RectPerimeter(434343, 898989))
	fmt.Println(RectPerimeter(10, -2))
}
\`\`\`

### Output

\`\`\`console
$ go run .
24
2666664
-1
\`\`\``
  },
  {
    id: 12,
    title: "retainfirsthalf",
    description: `Write a function called \`RetainFirstHalf()\` that takes a string as an argument and returns the first half of this string.

- If the length of the string is odd, round it down.
- If the string is empty, return an empty string.
- If the string length is equal to one, return the string.

### Expected function

\`\`\`go
func RetainFirstHalf(str string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(RetainFirstHalf("This is the 1st halfThis is the 2nd half"))
	fmt.Println(RetainFirstHalf("A"))
	fmt.Println(RetainFirstHalf(""))
	fmt.Println(RetainFirstHalf("Hello World"))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
This is the 1st half$
A$
$
Hello$
\`\`\``
  },
  {
    id: 13,
    title: "cameltosnakecase",
    description: `Write a function that converts a string from camelCase to snake_case.

- If the string is empty, return an empty string.
- If the string is not camelCase, return the string unchanged.
- If the string is camelCase, return the snake_case version of the string.

For this exercise you need to know that camelCase has two different writing alternatives that will be accepted:
- lowerCamelCase
- UpperCamelCase

Rules for writing in camelCase:
- The word does not end on a capitalized letter (CamelCasE).
- No two capitalized letters shall follow directly each other (CamelCAse).
- Numbers or punctuation are not allowed in the word anywhere (camelCase1).

### Expected function

\`\`\`go
func CamelToSnakeCase(s string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(CamelToSnakeCase("HelloWorld"))
	fmt.Println(CamelToSnakeCase("helloWorld"))
	fmt.Println(CamelToSnakeCase("camelCase"))
	fmt.Println(CamelToSnakeCase("CAMELtoSnackCASE"))
	fmt.Println(CamelToSnakeCase("camelToSnakeCase"))
	fmt.Println(CamelToSnakeCase("hey2"))
}
\`\`\`

### Output

\`\`\`console
$ go run .
Hello_World
hello_World
camel_Case
CAMELtoSnackCASE
camel_To_Snake_Case
hey2
\`\`\``
  },
  {
    id: 14,
    title: "digitlen",
    description: `Write a function \`DigitLen()\` that takes two integers as arguments and returns the times the first int can be divided by the second until it reaches zero.

- The second int must be between 2 and 36. If not, the function returns -1.
- If the first int is negative, reverse the sign and count the digits.

### Expected function

\`\`\`go
func DigitLen(n, base int) int {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(DigitLen(100, 10))
	fmt.Println(DigitLen(100, 2))
	fmt.Println(DigitLen(-100, 16))
	fmt.Println(DigitLen(100, -1))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
3$
7$
2$
-1$
\`\`\``
  },
  {
    id: 15,
    title: "firstword",
    description: `Write a function that takes a string and return a string containing its first word, followed by a newline (\`'\\n'\`).

- A word is a sequence of characters delimited by spaces or by the start/end of the argument.

### Expected Function

\`\`\`go
func FirstWord(s string) string {
    // ...
}
\`\`\`

### Usage

Here is a possible way to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(FirstWord("hello there"))
	fmt.Print(FirstWord(""))
	fmt.Print(FirstWord("hello   .........  bye"))
}
\`\`\`

### Output

\`\`\`console
$ go run .
hello

hello
$
\`\`\``
  },
  {
    id: 16,
    title: "fishandchips",
    description: `Write a function called \`FishAndChips()\` that takes an int and returns a string.

- If the number is divisible by 2, print fish.
- If the number is divisible by 3, print chips.
- If the number is divisible by 2 and 3, print fish and chips.
- If the number is negative return error: number is negative.
- If the number is non divisible by 2 or 3 return error: non divisible.

### Expected function

\`\`\`go
func FishAndChips(n int) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(FishAndChips(4))
	fmt.Println(FishAndChips(9))
	fmt.Println(FishAndChips(6))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
fish$
chips$
fish and chips$
\`\`\``
  },
  {
    id: 17,
    title: "gcd",
    description: `Write a function that takes two uint representing two strictly positive integers and returns their greatest common divisor.

- If any of the input numbers is 0, the function should return 0.

In mathematics, the greatest common divisor (GCD) of two or more integers, which are not all zero, is the largest positive integer that divides each of the integers.

### Expected function

\`\`\`go
func Gcd(a, b uint) uint {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(Gcd(42, 10))
	fmt.Println(Gcd(42, 12))
	fmt.Println(Gcd(14, 77))
	fmt.Println(Gcd(17, 3))
}
\`\`\`

### Output

\`\`\`console
$ go run .
2
6
7
1
\`\`\``
  },
  {
    id: 18,
    title: "hashcode",
    description: `Write a function called \`HashCode()\` that takes a string as an argument and returns a new hashed string.

- The hash equation is computed as follows:
\`(ASCII of current character + size of the string) % 127\`, ensuring the result falls within the ASCII range of 0 to 127.

- If the resulting character is unprintable add 33 to it.

### Expected function

\`\`\`go
func HashCode(dec string) string {
}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(HashCode("A"))
	fmt.Println(HashCode("AB"))
	fmt.Println(HashCode("BAC"))
	fmt.Println(HashCode("Hello World"))
}
\`\`\`

### Output

\`\`\`console
$ go run .
B
CD
EDF
Spwwz+bz}wo
\`\`\``
  },
  {
    id: 19,
    title: "lastword",
    description: `Write a function \`LastWord\` that takes a string and returns its last word followed by a \\n.

- A word is a section of string delimited by spaces or by the start/end of the string.

### Expected function

\`\`\`go
func LastWord(s string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(LastWord("this        ...        is sparta, then again, maybe    not"))
	fmt.Print(LastWord(" lorem,ipsum "))
	fmt.Print(LastWord(" "))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
not$
lorem,ipsum$
$
$
\`\`\``
  },
  {
    id: 20,
    title: "repeatalpha",
    description: `Write a function called \`RepeatAlpha\` that takes a string and displays it repeating each alphabetical character as many times as its alphabetical index.

'a' becomes 'a', 'b' becomes 'bb', 'e' becomes 'eeeee', etc...

### Expected Function

\`\`\`go
func RepeatAlpha(s string) string {
}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(RepeatAlpha("abc"))
	fmt.Println(RepeatAlpha("Choumi."))
	fmt.Println(RepeatAlpha(""))
	fmt.Println(RepeatAlpha("abacadaba 01!"))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
abbccc$
CCChhhhhhhhooooooooooooooouuuuuuuuuuuuuuuuuuuuummmmmmmmmmmmmiiiiiiiii.$
$abbacccaddddabba 01!$$
\`\`\``
  },
  {
    id: 21,
    title: "searchreplace",
    description: `Write a program that takes 3 arguments, the first argument is a string in which a letter (the 2nd argument) will be replaced by another one (the 3rd argument).

- If the number of arguments is different from 3, the program displays nothing.
- If the second argument is not contained in the first one (the string) then the program rewrites the string followed by a newline (\`'\\n'\`).

### Usage

\`\`\`console
$ go run . "hella there" "a" "o"
hello there
$ go run . "hallo thara" "a" "e"
hello there
$ go run . "abcd" "z" "l"
abcd
$go run . "something" "a" "o" "b" "c"$
\`\`\``
  },
  {
    id: 22,
    title: "cleanstr",
    description: `Write a program that takes a string, and displays this string with exactly:
- one space between words.
- without spaces nor tabs at the beginning nor at the end.
- with the result followed by a newline ("\\n").

A "word" is defined as a part of a string delimited either by spaces/tabs, or by the start/end of the string.

If the number of arguments is not 1, or if there are no words to display, the program displays a newline("\\n").

### Usage

\`\`\`console
$ go run . "you see it's easy to display the same thing" | cat -e
you see it's easy to display the same thing$
$ go run . " only    it's  harder   " | cat -e
only it's harder$
$go run . " how funny" "Did you   hear Mathilde ?" | cat -e$
$ go run . "" | cat -e
$
\`\`\``
  },
  {
    id: 23,
    title: "expandstr",
    description: `Write a program that takes a string and displays it with exactly three spaces between each word, with no spaces nor tabs at neither the beginning nor the end.

The string will be followed by a newline (\`'\\n'\`).

A word, in this exercise, is a sequence of visible characters.

If the number of arguments is not 1, or if there are no word, the program displays nothing.

### Usage

\`\`\`console
$ go run . "you   see   it's   easy   to   display the   same   thing" | cat -e
you   see   it's   easy   to   display   the   same   thing$
$ go run . "   only  it's harder   " | cat -e
only   it's   harder$
$go run . " how funny it is" "did you  hear, Mathilde ?" | cat -e$ go run . | cat -e
$
\`\`\``
  },
  {
    id: 24,
    title: "findprevprime",
    description: `Write a function that returns the first prime number that is equal or inferior to the int passed as parameter.

If there are no primes inferior to the int passed as parameter the function should return 0.

### Expected function

\`\`\`go
func FindPrevPrime(nb int) int {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import "fmt"

func main() {
	fmt.Println(FindPrevPrime(5))
	fmt.Println(FindPrevPrime(4))
}
\`\`\`

### Output

\`\`\`console
$ go run .
5
3
\`\`\``
  },
  {
    id: 25,
    title: "fromto",
    description: `Write a function that takes two integers and returns a string showing the range of numbers from the first to the second.

- The numbers must be separated by a comma and a space.
- If any of the arguments is bigger than 99 or less than 0, the function returns "Invalid" followed by a newline \\n.
- Prepend a 0 to any number that is less than 10.
- Add a new line \\n at the end of the string.

### Expected function

\`\`\`go
func FromTo(from int, to int) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(FromTo(1, 10))
	fmt.Print(FromTo(10, 1))
	fmt.Print(FromTo(10, 10))
	fmt.Print(FromTo(100, 10))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
01, 02, 03, 04, 05, 06, 07, 08, 09, 10$
10, 09, 08, 07, 06, 05, 04, 03, 02, 01$
10$
Invalid$
\`\`\``
  },
  {
    id: 26,
    title: "iscapitalized",
    description: `Write a function \`IsCapitalized()\` that takes a string as an argument and returns true if each word in the string begins with either an uppercase letter or a non-alphabetic character.

- If any of the words begin with a lowercase letter return false.
- If the string is empty return false.

### Expected function

\`\`\`go
func IsCapitalized(s string) bool {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(IsCapitalized("Hello! How are you?"))
	fmt.Println(IsCapitalized("Hello How Are You"))
	fmt.Println(IsCapitalized("Whats 4this 100K?"))
	fmt.Println(IsCapitalized("Whatsthis4"))
	fmt.Println(IsCapitalized("!!!!Whatsthis4"))
	fmt.Println(IsCapitalized(""))
}
\`\`\`

### Output

\`\`\`console
$ go run .
false
true
true
true
true
false
\`\`\``
  },
  {
    id: 27,
    title: "itoa",
    description: `Write a function that simulates the behavior of the \`Itoa\` function in Go. Itoa transforms a number represented as an int in a number represented as a string.

- For this exercise the handling of the signs + or - does have to be taken into account.

### Expected function

\`\`\`go
func Itoa(n int) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
    fmt.Println(Itoa(12345))
    fmt.Println(Itoa(0))
    fmt.Println(Itoa(-1234))
    fmt.Println(Itoa(987654321))
}
\`\`\`

### Output

\`\`\`console
$ go run .
12345
0
-1234
987654321
\`\`\``
  },
  {
    id: 28,
    title: "printmemory",
    description: `Write a function that takes \`(arr [10]byte)\`, and displays the memory as in the example.

After displaying the memory the function must display all the ASCII graphic characters. The non printable characters must be replaced by a dot.

The ASCII graphic characters are any characters intended to be written, printed, or otherwise displayed in a form that can be read by humans.

### Expected function

\`\`\`go
func PrintMemory(arr [10]byte) {

}
\`\`\`

${printRuneImport}

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

func main() {
	PrintMemory([10]byte{'h', 'e', 'l', 'l', 'o', 16, 21, '*'})
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
68 65 6c 6c$
6f 10 15 2a$
00 00$
hello..*..$
\`\`\``
  },
  {
    id: 29,
    title: "printrevcomb",
    description: `Write a program that prints in descending order on a single line all unique combinations of three different digits so that the first digit is greater than the second and the second is greater than the third.

These combinations are separated by a comma and a space.

${printRuneImport}

### Usage

\`\`\`console
$ go run . | cat -e
987, 986, 985, 984, 983, 982, 981, 980, 976, ..., 310, 210$
\`\`\`

Note: 999 or 000 are not valid. 789 is not valid because the first digit must be greater than the second.`
  },
  {
    id: 30,
    title: "thirdtimeisacharm",
    description: `Write a function \`ThirdTimeIsACharm()\` that takes a string as an argument and returns another string with every third character.

- Return the output followed by a newline \\n.
- If the string is empty, return a newline \\n.
- If there is no third character, return a newline \\n.

### Expected function

\`\`\`go
func ThirdTimeIsACharm(str string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(ThirdTimeIsACharm("123456789"))
	fmt.Print(ThirdTimeIsACharm(""))
	fmt.Print(ThirdTimeIsACharm("a b c d e f"))
	fmt.Print(ThirdTimeIsACharm("12"))
}
\`\`\`

### Output

\`\`\`console
$ go run . | cat -e
369$
$
b e$
$
\`\`\``
  },
  {
    id: 31,
    title: "weareunique",
    description: `Write a function that takes two strings and returns the number of characters that are not included in both, without repeating characters.

- If there is no unique characters return 0.
- If both strings are empty return -1.

### Expected function

\`\`\`go
func WeAreUnique(str1 , str2 string) int {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(WeAreUnique("foo", "boo"))
	fmt.Println(WeAreUnique("", ""))
	fmt.Println(WeAreUnique("abc", "def"))
}
\`\`\`

### Output

\`\`\`console
$ go run .
2
-1
6
\`\`\``
  },
  {
    id: 32,
    title: "zipstring",
    description: `Write a function that takes a string and returns a new string that replaces every character with the number of duplicates and the character itself, deleting the extra duplications.

- The letters are from the latin alphabet list only. Any other character, symbols, shall not be tested.

### Expected function

\`\`\`go
func ZipString(s string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(ZipString("YouuungFellllas"))
	fmt.Println(ZipString("Thee quuick browwn fox juumps over the laaazy dog"))
	fmt.Println(ZipString("Helloo Therre!"))
}
\`\`\`

### Output

\`\`\`console
$ go run .
1Y1o3u1n1g1F1e4l1a1s
1T1h2e1 1q2u1i1c1k1 1b1r1o2w1n1 1f1o1x1 1j2u1m1p1s1 1o1v1e1r1 1t1h1e1 1l3a1z1y1 1d1o1g
1H1e2l2o1 1T1h1e2r1e1!
\`\`\``
  },
  {
    id: 33,
    title: "addprimesum",
    description: `Write a program that takes a positive integer as argument and displays the sum of all prime numbers inferior or equal to it followed by a newline (\`'\\n'\`).

- If the number of arguments is different from 1, or if the argument is not a positive number, the program displays 0 followed by a newline.

### Usage

\`\`\`console
$ go run . 5
10
$ go run . 7
17
$ go run . -2
0
$ go run . 0
0
$ go run .
0
$ go run . 5 7
0
\`\`\``
  },
  {
    id: 34,
    title: "canjump",
    description: `
Given an array of non-negative integers representing the number of steps you can take forward from each position, implement the function CanJump() which takes a slice of unsigned integers \`[]uint\` as input and returns a boolean value. This function should determine if it's possible to reach and stay at the last index of the array starting from the first index, based on the steps you need to advance. Be aware that:

- Each value represents the exact number of steps you must take forward from that position.
- The function should return true if it's possible to reach and stay at the last index without stepping out of the array, and false otherwise.
- If the input has only one element, that is the last position in the array so the function will return true but if the array is empty it returns false.

Let's take the example array \`input := []uint{2, 3, 1, 1, 4}\`.

\`\`\`console
Position: 0  1  2  3  4
Steps:    2  3  1  1  4
          ^

// Starting from position 0, you have 2 steps to move forward. This means you will move to positions 2.

Position: 0  1  2  3  4
Steps:    2  3  1  1  4
                ^

// From position 2, you have 1 step, so you will move to position 3.

Position: 0  1  2  3  4
Steps:    2  3  1  1  4
                   ^

// Finally, from position 3, you have 1 step to reach the last index at position 4 confirming that it's possible so the output will be "True".

Position: 0  1  2  3  4
Steps:    2  3  1  1  4
                      ^
\`\`\`

### Expected function

\`\`\`go
func CanJump(steps []uint) bool {
}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	input1 := []uint{2, 3, 1, 1, 4}
	fmt.Println(CanJump(input1))

	input2 := []uint{3, 2, 1, 0, 4}
	fmt.Println(CanJump(input2))

	input3 := []uint{0}
	fmt.Println(CanJump(input3))
}
\`\`\`

And its output :

\`\`\`console
$ go run .
true
false
true
$
\`\`\``
  },
  {
    id: 35,
    title: "chunk",
    description: `
### Instructions

Write a function called \`Chunk\` that receives as parameters a slice, \`slice []int\`, and a number \`size int\`. The goal of this function is to chunk a slice into many sub slices where each sub slice has the length of \`size\`.

- If the \`size\` is \`0\` it should print a newline (\`'\\n'\`).

### Expected function

\`\`\`go
func Chunk(slice []int, size int) {

}
\`\`\`

### Usage

Here is a possible program to test your function :

\`\`\`go
package main

func main() {
	Chunk([]int{}, 10)
	Chunk([]int{0, 1, 2, 3, 4, 5, 6, 7}, 0)
	Chunk([]int{0, 1, 2, 3, 4, 5, 6, 7}, 3)
	Chunk([]int{0, 1, 2, 3, 4, 5, 6, 7}, 5)
	Chunk([]int{0, 1, 2, 3, 4, 5, 6, 7}, 4)
}
\`\`\`

And its output :

\`\`\`console
$ go run .
[]

[[0 1 2] [3 4 5] [6 7]]
[[0 1 2 3 4] [5 6 7]]
[[0 1 2 3] [4 5 6 7]]
$
\`\`\``
  },
  {
    id: 36,
    title: "concatalternate",
    description: `
### Instructions

Write a function \`ConcatAlternate()\` that receives two slices of an \`int\` as arguments and returns a new slice with the result of the alternated values of each slice.

- The input slices can be of different lengths.
- The new slice should start with an element of the largest slice.
- If the slices are of equal length, the new slice should return the elements of the first slice first and then the elements of the second slice.

### Expected function

\`\`\`go
func ConcatAlternate(slice1, slice2 []int) []int {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(ConcatAlternate([]int{1, 2, 3}, []int{4, 5, 6}))
	fmt.Println(ConcatAlternate([]int{2, 4, 6, 8, 10}, []int{1, 3, 5, 7, 9, 11}))
	fmt.Println(ConcatAlternate([]int{1, 2, 3}, []int{4, 5, 6, 7, 8, 9}))
	fmt.Println(ConcatAlternate([]int{1, 2, 3}, []int{}))
}
\`\`\`

And its output:

\`\`\`console
$ go run .
[1 4 2 5 3 6]
[1 2 3 4 5 6 7 8 9 10 11]
[4 1 5 2 6 3 7 8 9]
[1 2 3]
$
\`\`\``
  },
  {
    id: 37,
    title: "concatslice",
    description: `
### Instructions

Write a function \`ConcatSlice()\` that takes two slices of integers as arguments and returns the concatenation of the two slices.

### Expected function

\`\`\`go
func ConcatSlice(slice1, slice2 []int) []int {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(ConcatSlice([]int{1, 2, 3}, []int{4, 5, 6}))
	fmt.Println(ConcatSlice([]int{}, []int{4, 5, 6, 7, 8, 9}))
	fmt.Println(ConcatSlice([]int{1, 2, 3}, []int{}))
}
\`\`\`

And its output:

\`\`\`console
$ go run .
[1 2 3 4 5 6]
[4 5 6 7 8 9]
[1 2 3]
$
\`\`\``
  },
  {
    id: 38,
    title: "fprime",
    description: `
### Instructions

Write a program that takes a positive \`int\` and displays its prime factors, followed by a newline (\`'\\n'\`).

- Factors must be displayed in ascending order and separated by \`*\`.

- If the number of arguments is different from 1, if the argument is invalid, or if the integer does not have a prime factor, the program displays nothing.

### Usage

\`\`\`console
$ go run . 225225
3*3*5*5*7*11*13
$ go run . 8333325
3*3*5*5*7*11*13*37
$ go run . 9539
9539
$ go run . 804577
804577
$ go run . 42
2*3*7
$go run . a$ go run . 0
$go run . 1$
\`\`\``
  },
  {
    id: 39,
    title: "hiddenp",
    description: `
### Instructions

Write a program named \`hiddenp\` that takes two \`strings\` as arguments. The program should check if the first string \`s1\` is hidden in the second \`s2\`.
\`s1\` is considered hidden in \`s2\` if it is possible to find each character from \`s1\` in \`s2\`, in the same order as they appear in \`s1\`, but not necessarily consecutively.

- If \`s1\` is hidden in \`s2\`, the program should display \`1\` followed by a newline.
- If \`s1\` is not hidden in \`s2\`, the program should display \`0\` followed by a newline.
- If \`s1\` is an empty string, it is considered hidden in any string.
- If the number of arguments is different from 2, the program should display nothing.

### Usage

\`\`\`console
$ go run . "fgex.;" "tyf34gdgf;'ektufjhgdgex.;.;rtjynur6" | cat -e
1$
$ go run . "abc" "2altrb53c.sse" | cat -e
1$
$ go run . "abc" "btarc" | cat -e
0$
$ go run . "DD" "DABC" | cat -e
0$
$ go run .
$
\`\`\``
  },
  {
    id: 40,
    title: "inter",
    description: `
### Instructions

Write a program that takes two \`string\` and displays, without doubles, the characters that appear in both \`string\`, in the order they appear in the first one.

- The display will be followed by a newline (\`'\\n'\`).

- If the number of arguments is different from 2, the program displays nothing.

${printRuneImport}

### Usage

\`\`\`console
$ go run . "padinton" "paqefwtdjetyiytjneytjoeyjnejeyj"
padinto
$ go run . ddf6vewg64f  twthgdwthdwfteewhrtag6h4ffdhsd
df6ewg4
$
\`\`\``
  },
  {
    id: 41,
    title: "reversestrcap",
    description: `
### Instructions

Write a program that takes one or more arguments and that, for each argument, puts the last letter of each word in uppercase and the rest in lowercase. It displays the result followed by a newline ('\\n').

If there are no argument, the program displays nothing.

${printRuneImport}

### Usage

\`\`\`console
$ go run . "First SMALL TesT" | cat -e
firsT smalL tesT$
$ go run . "SEconD Test IS a LItTLE EasIEr" "bEwaRe IT'S NoT HARd WhEN " " Go a dernier 0123456789 for the road e" | cat -e
seconD tesT iS A littlE easieR$
bewarE it'S noT harD wheN $ gO A dernieR 0123456789 foR thE roaD E$$ go run .
$
\`\`\``
  },
  {
    id: 42,
    title: "saveandmiss",
    description: `
### Instructions

Write a function called \`SaveAndMiss()\` that takes a \`string\` and an \`int\` as an argument. The function should move through the \`string\` in sets determined by the \`int\`, saving the first set, omitting the second, saving the third, and so on, in a 'save' and 'miss' fashion until the end of the \`string\` is reached. Return a \`string\` containing the saved characters.

> If the \`int\` is \`0\` or a negative number return the original \`string\`.

### Expected function

\`\`\`go
func SaveAndMiss(arg string, num int) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(SaveAndMiss("123456789", 3))
	fmt.Println(SaveAndMiss("abcdefghijklmnopqrstuvwyz", 3))
	fmt.Println(SaveAndMiss("", 3))
	fmt.Println(SaveAndMiss("hello you all ! ", 0))
	fmt.Println(SaveAndMiss("what is your name?", 0))
	fmt.Println(SaveAndMiss("go Exercise Save and Miss", -5))
}
\`\`\`

And its output:

\`\`\`console
$ go run . | cat -e
123789$
abcghimnostuz$
$
hello you all ! $
what is your name?$
go Exercise Save and Miss$
\`\`\``
  },
  {
    id: 43,
    title: "union",
    description: `
### Instructions

Write a program that takes two \`string\` and displays, without doubles, the characters that appear in either one of the \`string\`.

The display will be in the same order that the characters appear on the command line and will be followed by a newline (\`'\\n'\`).

If the number of arguments is different from 2, then the program displays a newline (\`'\\n'\`).

${printRuneImport}

### Usage

\`\`\`console
$ go run . zpadinton paqefwtdjetyiytjneytjoeyjnejeyj | cat -e
zpadintoqefwjy$
$
$ go run . ddf6vewg64f gtwthgdwthdwfteewhrtag6h4ffdhsd | cat -e
df6vewg4thras$
$
$ go run . rien "cette phrase ne cache rien" | cat -e
rienct phas$
$
$go run . | cat -e$
$ go run . rien | cat -e
$
\`\`\``
  },
  {
    id: 44,
    title: "wdmatch",
    description: `
### Instructions

Write a program that takes two \`string\` and checks whether it is possible to write the first \`string\` with characters from the second \`string\`. This rewrite must respect the order in which these characters appear in the second \`string\`.

If it is possible, the program displays the \`string\` followed by a newline (\`'\\n'\`), otherwise it simply displays nothing.

If the number of arguments is different from 2, the program displays nothing.

${printRuneImport}

### Usage

\`\`\`console
$ go run . 123 123
123
$ go run . faya fgvvfdxcacpolhyghbreda
faya
$go run . faya fgvvfdxcacpolhyghbred$ go run . error rrerrrfiiljdfxjyuifrrvcoojh
$ go run . "quarante deux" "qfqfsudf arzgsayns tsregfdgs sjytdekuoixq "
quarante deux
$ go run .
$
\`\`\``
  },
  {
    id: 45,
    title: "fifthandskip",
    description: `
### Instructions

Write a function \`FifthAndSkip()\` that takes a \`string\` and returns another \`string\`. The function separates every five characters of the \`string\` with a space and removes the sixth one.

- If there are spaces in the middle of a word, ignore them and get the first character after the spaces until you reach a length of 5.
- If the \`string\` is less than 5 characters return \`Invalid Input\` followed by a newline \`\\n\`.
- If the \`string\` is empty return a newline \`\\n\`.

### Expected function

\`\`\`go
func FifthAndSkip(str string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(FifthAndSkip("abcdefghijklmnopqrstuwxyz"))
	fmt.Print(FifthAndSkip("This is a short sentence"))
	fmt.Print(FifthAndSkip("1234"))
}
\`\`\`

And its output:

\`\`\`console
$ go run . | cat -e
abcde ghijk mnopq stuwx z$
Thisi ashor sente ce$
Invalid Input$
\`\`\``
  },
  {
    id: 46,
    title: "notdecimal",
    description: `
### Instructions

Write a function called \`NotDecimal()\` that takes as an argument a \`string\` in form of a float number with the decimal point and returns a string converted to \`int\` without the decimal point (you will have to multiply it by 10^n to remove the \`.\`).

- If the number doesn't have a decimal point or there is only a zero after the \`.\` return the number followed by a newline \`\\n\`.
- If the argument is empty return a newline \`\\n\`.
- If the argument is not a number return it followed by a newline \`\\n\`.

### Expected function

\`\`\`go
func NotDecimal(dec string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(NotDecimal("0.1"))
	fmt.Print(NotDecimal("174.2"))
	fmt.Print(NotDecimal("0.1255"))
	fmt.Print(NotDecimal("1.20525856"))
	fmt.Print(NotDecimal("-0.0f00d00"))
	fmt.Print(NotDecimal(""))
	fmt.Print(NotDecimal("-19.525856"))
	fmt.Print(NotDecimal("1952"))
}
\`\`\`

And its output:

\`\`\`console
$ go run .  | cat -e
1$
1742$
1255$
120525856$
-0.0f00d00$
$
-19525856$
1952$
\`\`\``
  },
  {
    id: 47,
    title: "revconcatalternate",
    description: `
### Instructions

Write a function \`RevConcatAlternate()\` that receives two slices of \`int\` as arguments and returns a new slice with alternated values of each slice in reverse order.

- The input slices can have different lengths.
- The new slice should start with the elements from the largest slice first and when they became equal size slices, it should add an element of the first given slice.
- If the slices are of equal length, the new slice should start with an element of the first slice.

> Note: you can check the examples bellow for more details.

### Expected function

\`\`\`go
func RevConcatAlternate(slice1, slice2 []int) []int {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Println(RevConcatAlternate([]int{1, 2, 3}, []int{4, 5, 6}))
	fmt.Println(RevConcatAlternate([]int{1, 2, 3}, []int{4, 5, 6, 7, 8, 9}))
	fmt.Println(RevConcatAlternate([]int{1, 2, 3, 9, 8}, []int{4, 5}))
	fmt.Println(RevConcatAlternate([]int{1, 2, 3}, []int{}))
}
\`\`\`

And its output:

\`\`\`console
$ go run .
[3 6 2 5 1 4]
[9 8 7 3 6 2 5 1 4]
[8 9 3 2 5 1 4]
[3 2 1]
$
\`\`\``
  },
  {
    id: 48,
    title: "slice",
    description: `
### Instructions

The function receives a slice of strings and one or more integers, and returns a slice of strings. The returned slice is part of the received one but cut from the position indicated in the first int, until the position indicated by the second int.

In case there only exists one int, the resulting slice begins in the position indicated by the int and ends at the end of the received slice.

The integers can be negative.

### Expected function

\`\`\`go
func Slice(a []string, nbrs... int) []string{

}
\`\`\`

### Usage

Here is a possible program to test your function :

\`\`\`go
package main

import (
    "fmt"
)

func main(){
    a := []string{"coding", "algorithm", "ascii", "package", "golang"}
    fmt.Printf("%#v\\n", Slice(a, 1))
    fmt.Printf("%#v\\n", Slice(a, 2, 4))
    fmt.Printf("%#v\\n", Slice(a, -3))
    fmt.Printf("%#v\\n", Slice(a, -2, -1))
    fmt.Printf("%#v\\n", Slice(a, 2, 0))
}
\`\`\`

And its output :

\`\`\`console
$ go run .
[]string{"algorithm", "ascii", "package", "golang"}
[]string{"ascii", "package"}
[]string{"ascii", "package", "golang"}
[]string{"package"}
[]string(nil)
\`\`\``
  },
  {
    id: 49,
    title: "findpairs",
    description: `
### Instructions

Write a program that finds all pairs of elements in an integer array that sum up to a given target value. The program should output a list of pairs, each representing the indices of the elements that form the pair.

In this exercise you must take in consideration the following:

- Ensure it's possible to have positive or negative integers in the array.
- Ensure each element is used only once in a pair, although the element can be repeated in different pairs.
- Allow for multiple pairs to sum up to the target value.
- The output messages should follow the one given in the examples bellow.
- Return the message **"No pairs found."** when no pair is present.
- Return the message **"Invalid target sum."** if the target is invalid.
- Return the message **"Invalid number: <number>"** if the number in the array is invalid.
- For any input format that deviates from the specified format \`"[1, 2, 3, 4, 5]"\` \`"6"\`, the program will return an "Invalid input." error message.

### Usage

\`\`\`console
$ go run . "[1, 2, 3, 4, 5]" "6"
Pairs with sum 6: [[0 4] [1 3]]
$ go run . "[-1, 2, -3, 4, -5]" "1"
Pairs with sum 1: [[0 1] [2 3]]
$ go run . "[1, 2, 3, 4, 5]" "10"
No pairs found.
$ go run . "[-1, -2, -3, -4, -5]" "-5"
Pairs with sum -5: [[0 3] [1 2]]
$ go run . "[1, 2, 3, 4, 20, -4, 5]" "2 5"
Invalid target sum.
$ go run . "[1, 2, 3, 4, 20, p, 5]" "5"
Invalid number: p
$ go run . "[1, 2, 3, 4" "5"
Invalid input.
$ go run . "1, 2, 3, 4" "5"
Invalid input.
$
\`\`\``
  },
  {
    id: 50,
    title: "revwstr",
    description: `
### Instructions

Write a program that takes a \`string\` as a parameter, and prints its words in reverse, followed by a newline.

- A word is a sequence of **alphanumerical** characters.

- If the number of arguments is different from 1, the program will display nothing.

- In the parameters that are going to be tested, there will not be any extra spaces. (meaning that there will not be additional spaces at the beginning or at the end of the \`string\` and that words will always be separated by exactly one space).

### Usage

\`\`\`console
$ go run . "the time of contempt precedes that of indifference"
indifference of that precedes contempt of time the
$ go run . "abcdefghijklm"
abcdefghijklm
$ go run . "he stared at the mountain"
mountain the at stared he
$go run . "" | cat-e$
$
\`\`\``
  },
  {
    id: 51,
    title: "rostring",
    description: `
### Instructions

Write a program that takes a \`string\` and displays this \`string\` after rotating it one word to the left.

Thus, the first word becomes the last, and others stay in the same order.

A word is a sequence of **alphanumerical** characters.

Words will be separated by only one space in the output.

If the number of arguments is different from 1, the program displays a newline.

${printRuneImport}

### Usage

\`\`\`console
$ go run . "abc    " | cat -e
abc$
$ go run . "Let there      be light"
there be light Let
$ go run . "      AkjhZ zLKIJz , 23y"
zLKIJz , 23y AkjhZ
$go run . | cat -e$
$
\`\`\``
  },
  {
    id: 52,
    title: "wordflip",
    description: `
### Instructions

Write a function \`WordFlip()\` that takes a \`string\` as input and returns it in reverse order.

- The output should be followed by a newline \`\\n\`.
- If the string is empty, return \`Invalid Output\` followed by a newline.
- Ignore multiple spaces between words and trim any leading or trailing spaces in the string.

### Expected function

\`\`\`go
func WordFlip(str string) string {

}
\`\`\`

### Usage

Here is a possible program to test your function:

\`\`\`go
package main

import (
	"fmt"
)

func main() {
	fmt.Print(WordFlip("First second last"))
	fmt.Print(WordFlip(""))
	fmt.Print(WordFlip("     "))
	fmt.Print(WordFlip(" hello  all  of  you! "))
}
\`\`\`

And its output:

\`\`\`console
$ go run . | cat -e
last second First$
Invalid Output$
$
you! of all hello$
\`\`\``
  },
  {
    id: 53,
    title: "itoabase",
    description: `
### Instructions

Write a function that:

- converts an \`int\` value to a \`string\` using the specified base in the argument
- and that returns this \`string\`

The base is expressed as an \`int\`, from 2 to 16. The characters comprising
the base are the digits from 0 to 9, followed by uppercase letters from A to F.

For example, the base \`4\` would be the equivalent of "0123" and the base \`16\` would be the equivalent of "0123456789ABCDEF".

If the value is negative, the resulting \`string\` has to be preceded by a
minus sign \`-\`.

Only valid inputs will be tested.

### Expected function

\`\`\`go
func ItoaBase(value, base int) string {

}
\`\`\``
  },
  {
    id: 54,
    title: "options",
    description: `
### Instructions

Write a program that takes an undefined number of arguments which could be considered as \`options\` and writes on the standard output a representation of those \`options\` as groups of \`bytes\` followed by a newline (\`'\\n'\`).

- An \`option\` is an argument that begins with a \`-\` and that can have multiple characters which could be :
  - abcdefghijklmnopqrstuvwxyz

- All \`options\` are stocked in a single \`int\` and each \`options\` represents a bit of that \`int\`, and should be stocked like this :

            - 00000000 00000000 00000000 00000000
            - ******zy xwvutsrq ponmlkji hgfedcba

- Launching the program without arguments or with the \`-h\` flag activated must print all the valid \`options\` on the standard output, as shown on one of the following examples.

- Please note the \`-h\` flag has priority over the others flags when it is called first in one of the arguments. (See the examples)

- A wrong \`option\` must print \`Invalid Option\` followed by a newline.

### Usage

\`\`\`console
$ go run . | cat -e
options: abcdefghijklmnopqrstuvwxyz$
$ go run . -abc -ijk | cat -e
00000000 00000000 00000111 00000111$
$ go run . -z | cat -e
00000010 00000000 00000000 00000000$
$ go run . -abc -hijk | cat -e
options: abcdefghijklmnopqrstuvwxyz$
$ go run . -h | cat -e
options: abcdefghijklmnopqrstuvwxyz$
$ go run . -zh | cat -e
00000010 00000000 00000000 10000000$
$
\`\`\``
  },
  {
    id: 55,
    title: "piglatin",
    description: `
### Instructions

Write a **program** that transforms a string passed as argument in its \`Pig Latin\` version.

The rules used by Pig Latin are as follows:

- If a word begins with a vowel, just add "ay" to the end.
- If it begins with a consonant, then we take all consonants before the first vowel and we put them on the end of the word and add "ay" at the end.
- Only the latin vowels will be considered as vowel(aeiou).

If the word has no vowels, the program should print "No vowels".

If the number of arguments is different from one, the program prints nothing.

${printRuneImport}

### Usage

\`\`\`console
$ go run . pig | cat -e
igpay$
$ go run . Is | cat -e
Isay$
$ go run . crunch | cat -e
unchcray$
$ go run . crnch | cat -e
No vowels$
$go run . something else | cat -e$
\`\`\``
  },
  {
    id: 56,
    title: "romannumbers",
    description: `
### Instructions

Write a program called \`rn\`. The objective is to convert a number, given as an argument, into a roman number and print it with its roman number calculation.

The program should have a limit of \`4000\`. In case of an invalid number, for example \`"hello"\` or \`0\` the program should print \`ERROR: cannot convert to roman digit\`.

Roman Numerals reminder:

| I | 1 |
| :---: | :---: |
| V | 5 |
| X | 10 |
| L | 50 |
| C | 100 |
| D | 500 |
| M | 1000 |

For example, the number 1732 would be denoted MDCCXXXII in Roman numerals. However, Roman numerals are not a purely additive number system. In particular, instead of using four symbols to represent a 4, 40, 9, 90, etc. (i.e., IIII, XXXX, VIIII, LXXXX, etc.), such numbers are instead denoted by preceding the symbol for 5, 50, 10, 100, etc., with a symbol indicating subtraction. For example, 4 is denoted IV, 9 as IX, 40 as XL, etc.

The following table gives the Roman numerals for the first few positive integers.

| 1 | I | 11 | XI | 21 | XXI |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 2 | II | 12 | XII | 22 | XXII |
| 3 | III | 13 | XIII | 23 | XXIII |
| 4 | IV | 14 | XIV | 24 | XXIV |
| 5 | V | 15 | XV | 25 | XXV |
| 6 | VI | 16 | XVI | 26 | XXVI |
| 7 | VII | 17 | XVII | 27 | XXVII |
| 8 | VIII | 18 | XVIII | 28 | XXVIII |
| 9 | IX | 19 | XIX | 29 | XXIX |
| 10 | X | 20 | XX | 30 | XXX |

### Usage

\`\`\`console
$ go run . hello
ERROR: cannot convert to roman digit
$ go run . 123
C+X+X+I+I+I
CXXIII
$ go run . 999
(M-C)+(C-X)+(X-I)
CMXCIX
$ go run . 3999
M+M+M+(M-C)+(C-X)+(X-I)
MMMCMXCIX
$ go run . 4000
ERROR: cannot convert to roman digit
$
\`\`\``
  },
  {
    id: 57,
    title: "brackets",
    description: `
### Instructions

Write a program that takes an undefined number of \`string\` in arguments. For each argument, if the expression is correctly bracketed, the program prints on the standard output \`OK\` followed by a newline (\`'\\n'\`), otherwise it prints \`Error\` followed by a newline.

Symbols considered as brackets are parentheses \`(\` and \`)\`, square brackets \`[\` and \`]\` and curly braces \`{\` and \`}\`. Every other symbols are simply ignored.

An opening bracket must always be closed by the good closing bracket in the correct order. A \`string\` which does not contain any bracket is considered as a correctly bracketed \`string\`.

If there is no argument, the program must print nothing.

### Usage

\`\`\`console
$ go run . '(johndoe)' | cat -e
OK$
$ go run . '([)]' | cat -e
Error$
$ go run . '' '{[(0 + 0)(1 + 1)](3*(-1)){()}}' | cat -e
OK$
OK$
$ go run .
$
\`\`\``
  },
  {
    id: 58,
    title: "rpncalc",
    description: `
### Instructions

Write a program that takes a \`string\` which contains an equation written in
\`Reverse Polish Notation\` (RPN) as its first argument, that evaluates the equation, and that
prints the result on the standard output followed by a newline (\`'\\n'\`).

\`Reverse Polish Notation\` is a mathematical notation in which every operator
follows all of its operands. In RPN, every operator encountered evaluates the
previous 2 operands, and the result of this operation then becomes the first of
the two operands for the subsequent operator. Operands and operators must be
spaced by at least one space.

The following operators must be implemented : \`+\`, \`-\`, \`*\`, \`/\`, and \`%\`.

If the \`string\` is not valid or if there is not exactly one argument, \`Error\` must be printed
on the standard output followed by a newline.
If the \`string\` has extra spaces it is still considered valid.

All the given operands must fit in a \`int\`.

### Usage

\`\`\`console
$ go run . "1 2 * 3 * 4 +" | cat -e
10$
$ go run . "1 2 3 4 +" | cat -e
Error$
$ go run . | cat -e
Error$
$ go run . "     1      3 * 2 -" | cat -e
1$
$ go run . "     1      3 * ksd 2 -" | cat -e
Error$
\`\`\``
  },
  {
    id: 59,
    title: "brainfuck",
    description: `
### Instructions

Write a \`Brainfuck\` interpreter program.

The source code will be given as the first parameter, and will always be valid with fewer than 4096 operations.

Your \`Brainfuck\` interpreter will consist of an array of 2048 bytes, all initialized to 0, with a pointer to the first byte.

Every operator consists of a single character:

- \`>\`: increment the pointer.
- \`<\`: decrement the pointer.
- \`+\`: increment the pointed byte.
- \`-\`: decrement the pointed byte.
- \`.\`: print the pointed byte to standard output.
- \`[\`: If the byte at the current pointer is 0, skip forward to the command after the matching \`]\`.
- \`]\`: If the byte at the current pointer is not 0, jump back to the command after the matching \`[\`.
- Any other character is treated as a comment and ignored.

${printRuneImport}

### Usage

\`\`\`console
$ go run . "++++++++++[>+++++++>++++++++++>+++>+<<<<-]>++.>+.+++++++..+++.>++.<<+++++++++++++++.>.+++.------.--------.>+.>." | cat -e
Hello World!$
$ go run . "+++++[>++++[>++++H>+++++i<<-]>>>++\\n<<<<-]>>--------.>+++++.>." | cat -e
Hi$
$ go run . "++++++++++[>++++++++++>++++++++++>++++++++++<<<-]>---.>--.>-.>++++++++++." | cat -e
abc$
$ go run .
$
\`\`\``
  },
  {
    id: 60,
    title: "grouping",
    description: `
### Instructions

Write a program that receives two strings and replicates the use of brackets in regular expressions. Brackets in regular expressions returns the words that contain the expression inside of it.

The program should handle the "\`|\`" operator, which searches for both strings on each side of the operator.

The output of the program should be, the results of the regular expression, numbered and displayed by the order of appearance in the string.

If the number of arguments is different from 2, if the regular expression is not valid, if the last argument is empty or if there are no matches, the program should print nothing.

### Usage

\`\`\`console
$ go run . "(a)" "I'm heavy, jumpsuit is on steady, Lighter when I'm lower, higher when I'm heavy"
1: heavy
2: steady
3: heavy
$ go run . "(e|n)" "I currently have 4 windows opened upтАж and I donтАЩt know why."
1: currently
2: currently
3: have
4: windows
5: opened
6: opened
7: and
8: donтАЩt
9: know
$ go run . "(hi)" "He swore he just saw his sushi move."
1: his
2: sushi
$go run . "(s)" ""$ go run . "i" "Something in the air"
$
\`\`\``
  },
];
