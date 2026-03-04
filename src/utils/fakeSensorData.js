export function generateFakeSensorData(days = 30) {
  const data = [];
  const now = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);

    data.push({
      id: i,
      timestamp: date,
      kneeAngle: Math.floor(Math.random() * 90),
      muscleActivity: Math.floor(Math.random() * 600),
      legBend: Math.floor(Math.random() * 120),
      force: Math.floor(Math.random() * 40),
      heartRate: Math.floor(Math.random() * (110 - 60 + 1)) + 60,
      spo2: Math.floor(Math.random() * (100 - 92 + 1)) + 92,
    });
  }

  return data.reverse();
}
