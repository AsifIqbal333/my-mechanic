import { EstimatePartItem } from "@/types";
import { TableCell } from "@/components/ui/table";

export function ShowPartPrice({
  part,
  className,
}: {
  part: EstimatePartItem;
  className?: string;
}) {
  return part.price > 0 ? (
    <>
      <TableCell className={className}>
        {part.quantity} x ${part.price}
      </TableCell>
      <TableCell className={className}>
        ${(part.price * Number(part.quantity)).toFixed(2)}
      </TableCell>
    </>
  ) : (
    <>
      <TableCell colSpan={2} className={className}>
        Customer will bring part
      </TableCell>
    </>
  );
}
