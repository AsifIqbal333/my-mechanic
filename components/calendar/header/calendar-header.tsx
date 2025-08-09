export default function CalendarHeader({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex lg:flex-row flex-col lg:items-center justify-between p-0 lg:p-4 mb-4 gap-4 border-b">
      {children}
    </div>
  );
}
