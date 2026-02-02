import { backdropClasses } from '@mui/material';
import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';



// #endregion
export default function LineChartComp({ data, label1, label2 }) {
    return (
        <LineChart
            style={{ width: '100%', height: '100%', aspectRatio: 1.618 }}
            responsive
            data={data}
        // margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
        >
            <CartesianGrid strokeDasharray="solid" stroke="#e5e7eb" />
            <XAxis dataKey="name" tick={{ fontSize: 14, fill: "#6b7280" }} />
            <YAxis tick={{ fontSize: 14, fill: "#6b7280" }} />
            <Tooltip
                contentStyle={{
                    backgroundColor: "var(--bg-primary)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "14px",
                    color: "var(--text-primary)"
                }}
            />
            <Legend verticalAlign="top" align='right' height={36} />
            {label1 && <Line
                type="monotone"
                dataKey={label1}
                stroke="var(--text-primary)"
                strokeWidth={5}
                dot={{ r: 2 }}
                activeDot={{ r: 4 }}
            />}
            {label2 && <Line
                type="monotone"
                dataKey={label2}
                stroke="var(--accent-light)"          // Tailwind green
                strokeWidth={5}
                dot={{ r: 2 }}
                activeDot={{ r: 4 }}
            />}
        </LineChart>
    );
}
