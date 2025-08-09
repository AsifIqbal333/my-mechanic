export default function Copyright() {
  const date = new Date();
  return (
    <footer className="text-center py-3 mt-auto">
      <span className="text-theme-gray text-xs md:text-sm">
        Copyright © {date.getFullYear()}. All rights reserved.
      </span>
    </footer>
  );
}
