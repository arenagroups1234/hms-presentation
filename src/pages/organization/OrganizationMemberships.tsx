import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Building2, 
  CreditCard, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Filter,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { getOrganizations } from '@/services/organizationService';
import { Organization } from '@/types/organization';
import { PageHeader } from '@/components/common/PageHeader';

const ITEMS_PER_PAGE = 10;

export default function OrganizationMemberships() {
  const { toast } = useToast();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filterPlan, setFilterPlan] = useState<string>('all');

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setIsLoading(true);
      const data = await getOrganizations();
      setOrganizations(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load organization memberships',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Get unique plan names for filtering
  const availablePlans = useMemo(() => {
    const plans = new Set<string>();
    organizations.forEach((org: any) => {
      const planName = org.subscription?.plan?.name || org.current_plan?.name;
      if (planName) plans.add(planName);
    });
    return Array.from(plans);
  }, [organizations]);

  // Filter logic
  const filteredData = useMemo(() => {
    return organizations.filter((org: any) => {
      const planName = org.subscription?.plan?.name || org.current_plan?.name || 'No Plan';
      const matchesSearch = 
        org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterPlan === 'all' || planName === filterPlan;
      
      return matchesSearch && matchesFilter;
    });
  }, [organizations, searchTerm, filterPlan]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredData, currentPage]);

  const getPlanBadge = (org: any) => {
    const planName = org.subscription?.plan?.name || org.current_plan?.name;
    if (!planName) return <Badge variant="outline" className="text-slate-400">No Plan</Badge>;
    
    return (
      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200">
        <CreditCard className="h-3 w-3 mr-1" />
        {planName}
      </Badge>
    );
  };

  const getStatusBadge = (org: any) => {
    // Assuming backend provides subscription status
    const status = org.subscription?.status || (org.is_active ? 'active' : 'inactive');
    
    switch (status.toLowerCase()) {
      case 'active':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'expired':
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-red-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            Expired
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 p-6">
      <PageHeader 
        title="Organization Memberships" 
        description="Track which organizations are subscribed to which membership plans."
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="md:col-span-1 border-slate-200 shadow-sm rounded-2xl h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-500 uppercase tracking-wider">
              <Filter className="h-4 w-4" />
              Filter By Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button 
              variant={filterPlan === 'all' ? 'default' : 'ghost'} 
              className="w-full justify-start rounded-xl font-bold"
              onClick={() => { setFilterPlan('all'); setCurrentPage(1); }}
            >
              All Memberships
            </Button>
            {availablePlans.map(plan => (
              <Button 
                key={plan}
                variant={filterPlan === plan ? 'default' : 'ghost'} 
                className="w-full justify-start rounded-xl font-bold"
                onClick={() => { setFilterPlan(plan); setCurrentPage(1); }}
              >
                {plan}
              </Button>
            ))}
            <Button 
              variant={filterPlan === 'No Plan' ? 'default' : 'ghost'} 
              className="w-full justify-start rounded-xl font-bold"
              onClick={() => { setFilterPlan('No Plan'); setCurrentPage(1); }}
            >
              Unsubscribed
            </Button>
          </CardContent>
        </Card>

        <div className="md:col-span-3 space-y-4">
          <Card className="border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="pb-0 pt-6 px-6">
              <div className="flex items-center gap-4 relative">
                <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search organization or email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10 rounded-xl border-slate-200"
                />
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredData.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Building2 className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>No memberships found matching your criteria.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50 border-none">
                        <TableHead className="font-bold text-slate-600 rounded-l-xl">Organization</TableHead>
                        <TableHead className="font-bold text-slate-600">Current Plan</TableHead>
                        <TableHead className="font-bold text-slate-600">Status</TableHead>
                        <TableHead className="font-bold text-slate-600">Expiry Date</TableHead>
                        <TableHead className="font-bold text-slate-600 rounded-r-xl">Joined On</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedData.map((org: any) => (
                        <TableRow key={org.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-900">{org.name}</span>
                              <span className="text-xs text-slate-500">{org.email}</span>
                            </div>
                          </TableCell>
                          <TableCell>{getPlanBadge(org)}</TableCell>
                          <TableCell>{getStatusBadge(org)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <Calendar className="h-3 w-3" />
                              {org.subscription?.expiry_date ? new Date(org.subscription.expiry_date).toLocaleDateString() : 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-500">
                            {org.created_at ? new Date(org.created_at).toLocaleDateString() : '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                      <p className="text-sm text-slate-500 font-medium">Showing {(currentPage-1)*ITEMS_PER_PAGE + 1} to {Math.min(currentPage*ITEMS_PER_PAGE, filteredData.length)} of {filteredData.length}</p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className="rounded-xl"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className="rounded-xl"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
