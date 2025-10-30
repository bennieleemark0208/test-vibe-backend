import { useState, useEffect } from "react";
import { Transaction } from "@/types/transaction";
import { loadTransactions, saveTransactions, exportToCSV } from "@/lib/storage";
import { SummaryCards } from "@/components/SummaryCards";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionList } from "@/components/TransactionList";
import { TransactionFilters } from "@/components/TransactionFilters";
import { MonthlySummary } from "@/components/MonthlySummary";
import { Button } from "@/components/ui/button";
import { Plus, Download, Moon, Sun } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isWithinInterval, parseISO } from "date-fns";

const Index = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isDark, setIsDark] = useState(false);
  const { toast } = useToast();

  // Load transactions on mount
  useEffect(() => {
    const loaded = loadTransactions();
    setTransactions(loaded);
    setFilteredTransactions(loaded);
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = [...transactions];

    // Date filter
    if (startDate && endDate) {
      filtered = filtered.filter(t =>
        isWithinInterval(t.date, {
          start: parseISO(startDate),
          end: parseISO(endDate)
        })
      );
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter(t => t.category === categoryFilter);
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => b.date.getTime() - a.date.getTime());

    setFilteredTransactions(filtered);
  }, [transactions, startDate, endDate, categoryFilter]);

  // Toggle dark mode
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const handleAddTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
    };

    const updated = [...transactions, newTransaction];
    setTransactions(updated);
    saveTransactions(updated);

    toast({
      title: "Transaction added",
      description: `${transaction.type === "income" ? "Income" : "Expense"} of $${transaction.amount.toFixed(2)} added successfully.`,
    });
  };

  const handleEditTransaction = (transaction: Omit<Transaction, "id">) => {
    if (!editingTransaction) return;

    const updated = transactions.map(t =>
      t.id === editingTransaction.id
        ? { ...transaction, id: editingTransaction.id }
        : t
    );

    setTransactions(updated);
    saveTransactions(updated);
    setEditingTransaction(undefined);

    toast({
      title: "Transaction updated",
      description: "Transaction updated successfully.",
    });
  };

  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    saveTransactions(updated);

    toast({
      title: "Transaction deleted",
      description: "Transaction deleted successfully.",
      variant: "destructive",
    });
  };

  const handleExport = () => {
    exportToCSV(filteredTransactions);
    toast({
      title: "Export successful",
      description: "Transactions exported to CSV file.",
    });
  };

  const resetFilters = () => {
    setStartDate("");
    setEndDate("");
    setCategoryFilter("all");
  };

  return (
    <div className="min-h-screen bg-background transition-colors duration-200">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Expense Tracker</h1>
            <p className="text-muted-foreground mt-1">Track your income and expenses</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsDark(!isDark)}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button onClick={handleExport} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button onClick={() => setIsFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <SummaryCards transactions={transactions} />

        {/* Chart */}
        <div className="mt-8">
          <MonthlySummary transactions={transactions} />
        </div>

        {/* Filters */}
        <div className="mt-8">
          <TransactionFilters
            startDate={startDate}
            endDate={endDate}
            category={categoryFilter}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onCategoryChange={setCategoryFilter}
            onReset={resetFilters}
          />
        </div>

        {/* Transactions List */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recent Transactions</h2>
            <p className="text-sm text-muted-foreground">
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? "s" : ""}
            </p>
          </div>
          <TransactionList
            transactions={filteredTransactions}
            onEdit={(t) => {
              setEditingTransaction(t);
              setIsFormOpen(true);
            }}
            onDelete={handleDeleteTransaction}
          />
        </div>

        {/* Transaction Form Dialog */}
        <TransactionForm
          open={isFormOpen}
          onOpenChange={(open) => {
            setIsFormOpen(open);
            if (!open) setEditingTransaction(undefined);
          }}
          onSubmit={editingTransaction ? handleEditTransaction : handleAddTransaction}
          editingTransaction={editingTransaction}
        />
      </div>
    </div>
  );
};

export default Index;
