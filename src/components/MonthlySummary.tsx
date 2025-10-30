import { Transaction } from "@/types/transaction";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { startOfMonth, endOfMonth, eachMonthOfInterval, format, subMonths, isWithinInterval } from "date-fns";

interface MonthlySummaryProps {
  transactions: Transaction[];
}

export const MonthlySummary = ({ transactions }: MonthlySummaryProps) => {
  const now = new Date();
  const sixMonthsAgo = subMonths(now, 5);

  const months = eachMonthOfInterval({
    start: sixMonthsAgo,
    end: now
  });

  const monthlyData = months.map(month => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);

    const monthTransactions = transactions.filter(t =>
      isWithinInterval(t.date, { start: monthStart, end: monthEnd })
    );

    const income = monthTransactions
      .filter(t => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = monthTransactions
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      month: format(month, "MMM"),
      income: parseFloat(income.toFixed(2)),
      expense: parseFloat(expense.toFixed(2)),
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>6-Month Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--chart-grid))" />
            <XAxis 
              dataKey="month" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
              formatter={(value: number) => `$${value.toFixed(2)}`}
            />
            <Legend />
            <Bar 
              dataKey="income" 
              fill="hsl(var(--chart-income))" 
              radius={[4, 4, 0, 0]}
              name="Income"
            />
            <Bar 
              dataKey="expense" 
              fill="hsl(var(--chart-expense))" 
              radius={[4, 4, 0, 0]}
              name="Expenses"
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
