import React from 'react'
import { Pie, PieChart } from 'recharts';

function PieChartComp({data}) {
    return (
        <PieChart style={{ width: '100%', height: '100%' }} responsive>
            <Pie
                data={data}
                innerRadius="80%"
                outerRadius="100%"
                cornerRadius="50%"
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
                isAnimationActive={true}
                labelLine={false}
                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
                    const RADIAN = Math.PI / 180;
                    const radius = innerRadius + (outerRadius - innerRadius) / 2;
                    const x = cx + radius * Math.cos(-midAngle * RADIAN);
                    const y = cy + radius * Math.sin(-midAngle * RADIAN);

                    return (
                        <text
                            x={x}
                            y={y}
                            fill="#fff"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={12}
                            fontWeight={600}
                        >
                            {(percent * 100).toFixed(1)}%
                        </text>

                    );
                }}
            >
            </Pie>
        </PieChart>
    )
}

export default PieChartComp