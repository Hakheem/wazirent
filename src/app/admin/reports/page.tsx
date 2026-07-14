import { getReports } from "@/actions/report";
import Link from "next/link";

export default async function AdminReportsPage() {
    const res = await getReports();
    if (!res.ok) return <div className="p-8">Unauthorized or error.</div>;

    const reports = res.reports;
    return (
        <div className="p-8 max-w-7xl mx-auto">
            <h1 className="font-serif text-2xl text-white mb-4">Reports</h1>
            <div className="bg-[#0F0F0F] border border-white/10 rounded p-4">
                <table className="w-full table-fixed">
                    <thead>
                        <tr className="text-left text-sm text-[#8A8680]">
                            <th>Listing</th>
                            <th>Reporter</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reports.map((r: any) => (
                            <tr key={r.id} className="border-t border-white/6">
                                <td className="py-3">
                                    <Link href={`/admin/listings/${r.listing.id}`} className="text-[#C9A84C]">{r.listing.title}</Link>
                                </td>
                                <td>{r.reporter ? r.reporter.email : "Anonymous"}</td>
                                <td>{r.reason}</td>
                                <td>{r.status}</td>
                                <td>{new Date(r.createdAt).toLocaleString()}</td>
                                <td>
                                    <form method="post" action={`/api/admin/reports/${r.id}`}>
                                        <input type="hidden" name="status" value="REVIEWED" />
                                        <button type="submit" className="text-sm bg-[#C9A84C] px-3 py-1 rounded text-black">Mark Reviewed</button>
                                    </form>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
