import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function exportToCSV(data: any[], fileName: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]).join(",");
  const rows = data.map(obj => 
    Object.values(obj).map(val => {
      let cell = val === null || val === undefined ? "" : String(val);
      cell = cell.replace(/"/g, '""');
      if (cell.search(/([",\n])/g) >= 0) cell = `"${cell}"`;
      return cell;
    }).join(",")
  );

  const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${fileName}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function isMidFeatureActiveForHotel(hotelId: string | null | undefined, hotelDetails?: any): boolean {
  const targetId = hotelId || hotelDetails?.id;
  
  if (targetId) {
    try {
      const raw = localStorage.getItem('hms-mid-active-hotels');
      if (raw !== null) {
        const activeIds: string[] = JSON.parse(raw);
        return activeIds.includes(targetId);
      }
    } catch (e) {
      console.warn("Error reading hms-mid-active-hotels from localStorage", e);
    }
  }

  if (hotelDetails && typeof hotelDetails.mid_feature === 'boolean') {
    return hotelDetails.mid_feature;
  }

  return false;
}
