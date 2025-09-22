package main

import (
	"bufio"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"regexp"
	"strings"

	"golang.org/x/text/encoding/charmap"
	"golang.org/x/text/transform"
)

type Operation struct {
	Date        string
	Description string
	Amount      string
	Currency    string
	Category    string
}

type ContractBlock struct {
	Contract string
	Ops      []Operation
}

type BlockedOperation struct {
	Date        string
	Description string
	Amount      string
	Currency    string
	BlockAmount string
	BlockCurr   string
	DigitalCard string
	Category    string
}

type BlockedBlock struct {
	Contract string
	Ops      []BlockedOperation
}

func main() {
	re := regexp.MustCompile(`^\d{2}\.\d{2}\.\d{4} \d{2}:\d{2}:\d{2}$`)
	file, err := os.Open("../public/Vpsk.csv")

	if err != nil {
		log.Fatal(err)
	}
	defer file.Close()

	reader := transform.NewReader(file, charmap.Windows1251.NewDecoder())
	scanner := bufio.NewScanner(reader)

	var contracts []ContractBlock
	var blocked []BlockedBlock

	var currentContract *ContractBlock
	var currentBlocked *BlockedBlock

	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" {
			continue
		}

		// Detect contract sections
		if strings.HasPrefix(line, "Операции по") {
			if currentContract != nil {
				contracts = append(contracts, *currentContract)
			}
			contract := strings.TrimPrefix(line, "Операции по ........")
			currentContract = &ContractBlock{Contract: contract}
			continue
		}

		// Detect blocked amounts
		if strings.HasPrefix(line, "Заблокированные суммы по") {
			if currentBlocked != nil {
				blocked = append(blocked, *currentBlocked)
			}
			contract := strings.TrimPrefix(line, "Заблокированные суммы по ........")
			currentBlocked = &BlockedBlock{Contract: contract}
			continue
		}

		// Skip headers
		if strings.Contains(line, "Дата транзакции") || strings.Contains(line, "Всего по контракту") || strings.Contains(line, "Всего в данной валюте") {
			continue
		}

		// Split by *
		parts := strings.Split(line, ";")

		fmt.Println("parts", parts, len(parts))

		if re.MatchString(parts[0]) && currentBlocked != nil {
			// Parse blocked ops
			if len(parts) >= 8 {
				op := BlockedOperation{
					Date:        parts[0],
					Description: parts[1],
					Amount:      parts[2],
					Currency:    parts[3],
					BlockAmount: parts[4],
					BlockCurr:   parts[5],
					DigitalCard: parts[6],
					Category:    parts[7],
				}
				currentBlocked.Ops = append(currentBlocked.Ops, op)
			}
		} else if currentContract != nil {
			// Parse normal ops
			if len(parts) >= 9 {
				op := Operation{
					Date:        parts[0],
					Description: parts[1],
					Amount:      parts[2],
					Currency:    parts[3],
					Category:    parts[8],
				}
				currentContract.Ops = append(currentContract.Ops, op)
			}
		}
	}

	// Flush last sections
	if currentContract != nil {
		contracts = append(contracts, *currentContract)
	}
	if currentBlocked != nil {
		blocked = append(blocked, *currentBlocked)
	}

	if err := scanner.Err(); err != nil {
		log.Fatal(err)
	}

	// Print results
	fmt.Println("Contracts parsed:", len(contracts))
	for _, c := range contracts {
		fmt.Printf("Contract %s: %d ops\n", c.Contract, len(c.Ops))
	}

	fmt.Println("Blocked parsed:", len(blocked))
	for _, b := range blocked {
		fmt.Printf("Contract %s: %d blocked ops\n", b.Contract, len(b.Ops))
	}

	// Marshal (struct → JSON)
	data, err := json.MarshalIndent(contracts[:3], "", "  ")
	if err != nil {
		log.Fatal(err)
	}

	// Print JSON string
	fmt.Println(string(data))

	/* scanner := bufio.NewScanner(reader)
	for scanner.Scan() {
		line := scanner.Text()
		fields := strings.Split(line, ";")
		joined := strings.Join(fields, "*")
		fmt.Println(joined)
	}

	// Check for scanning errors
	if err := scanner.Err(); err != nil {
		log.Fatal(err)
	} */
}
