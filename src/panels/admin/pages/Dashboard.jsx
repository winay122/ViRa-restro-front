import Button from '../../../components/common/Button.jsx';  // Shared

export default function Dashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      <Button>Refresh Data</Button>
    </div>
  );
}