import React, { useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaSort, FaSortUp, FaSortDown, FaFilter } from 'react-icons/fa';
import { COLORS } from '../utils/constants';
import Skeleton from './Skeleton';

export const DataTable = ({ 
  columns, 
  data, 
  title, 
  subtitle,
  actions,
  searchable = true,
  itemsPerPage = 5,
  isLoading = false,
  filters = [] // Array of { key, label, options: [{value, label}] }
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filterText, setFilterText] = useState('');
  const [activeFilters, setActiveFilters] = useState({}); // { key: [values] }

  // Sorting logic
  const sortedData = React.useMemo(() => {
    let sortableData = [...data];
    if (sortConfig.key !== null) {
      sortableData.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableData;
  }, [data, sortConfig]);

  // Filtering logic
  const filteredData = React.useMemo(() => {
    return sortedData.filter(item => {
      // Global search filter
      const matchesSearch = Object.values(item).some(val => 
        String(val).toLowerCase().includes(filterText.toLowerCase())
      );

      // Advanced filters
      const matchesAdvanced = Object.entries(activeFilters).every(([key, values]) => {
        if (!values || values.length === 0) return true;
        return values.includes(String(item[key]));
      });

      return matchesSearch && matchesAdvanced;
    });
  }, [sortedData, filterText, activeFilters]);

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="ml-1.5 opacity-30" size={10} />;
    return sortConfig.direction === 'asc' 
      ? <FaSortUp className="ml-1.5 text-primary" size={10} /> 
      : <FaSortDown className="ml-1.5 text-primary" size={10} />;
  };

  return (
    <div className="bg-white rounded-[24px] border border-slate-100 shadow-premium overflow-hidden transition-colors duration-300">
      {/* Table Header */}
      <div className="p-4 md:p-8 border-b border-slate-50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg md:text-xl font-bold text-text-dark tracking-tight">{title}</h3>
            <p className="text-text-light text-xs md:text-sm mt-1 font-medium">
              {subtitle || `Total ${filteredData.length} records`}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {searchable && (
              <div className="relative group flex-1">
                <FaFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light group-focus-within:text-primary transition-colors text-xs" />
                <input 
                  type="text" 
                  placeholder="Search records..." 
                  className="pl-11 pr-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm outline-none w-full sm:w-64 focus:ring-2 focus:ring-primary/20 transition-all font-medium text-text-dark placeholder:text-text-light/50"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                />
              </div>
            )}
            <div className="flex items-center gap-2">
              {actions}
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        {filters.length > 0 && (
          <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-slate-50">
            {filters.map((filter) => (
              <div key={filter.key} className="flex flex-col gap-1.5 flex-1 min-w-[140px]">
                <label className="text-[10px] font-bold text-text-light uppercase tracking-widest ml-1">
                  {filter.label}
                </label>
                <select
                  multiple
                  value={activeFilters[filter.key] || []}
                  onChange={(e) => {
                    const values = Array.from(e.target.selectedOptions, option => option.value);
                    setActiveFilters(prev => ({
                      ...prev,
                      [filter.key]: values
                    }));
                  }}
                  className="bg-slate-50 border-none rounded-xl px-4 py-2 text-sm outline-none w-full focus:ring-2 focus:ring-primary/20 transition-all font-medium text-text-dark"
                  size={1}
                >
                  <option value="">All {filter.label}</option>
                  {filter.options.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            ))}
            {Object.keys(activeFilters).some(k => activeFilters[k].length > 0) && (
              <button 
                onClick={() => setActiveFilters({})}
                className="self-end mb-1 text-xs font-bold text-primary hover:text-primary-dark transition-all px-3 py-1.5 rounded-lg bg-primary/5 hover:bg-primary/10 active:scale-95"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Table Body */}
      <div className="overflow-x-auto scrollbar-hide">
        <table className="w-full text-left min-w-[600px] md:min-w-full">
          <thead>
            <tr className="bg-slate-50/50">
              {columns.map((col) => (
                <th 
                  key={col.key} 
                  className={`px-4 md:px-8 py-4 text-[11px] font-bold text-text-light uppercase tracking-widest cursor-pointer transition-colors group ${col.sortable ? '' : 'cursor-default'}`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center group-hover:text-text-dark transition-colors">
                    {col.label}
                    {col.sortable && getSortIcon(col.key)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading ? (
              // Loading State - Skeletons
              [...Array(itemsPerPage)].map((_, i) => (
                <tr key={`skeleton-${i}`}>
                  {columns.map((col, j) => (
                    <td key={`skeleton-td-${j}`} className="px-4 md:px-8 py-5">
                      <Skeleton height="20px" width={j === 0 ? "140px" : "100px"} />
                    </td>
                  ))}
                </tr>
              ))
            ) : currentItems.length > 0 ? (
              currentItems.map((row, i) => (
                <tr 
                  key={i} 
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 md:px-8 py-5">
                      {col.render ? col.render(row[col.key], row) : (
                        <span className="text-sm font-semibold text-text-dark">{row[col.key]}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-4 md:px-8 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-4 bg-slate-50 rounded-full text-text-light">
                      <FaFilter size={24} />
                    </div>
                    <p className="text-text-light font-medium italic">No records found matching your criteria</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer / Pagination */}
      {totalPages > 1 && (
        <div className="px-8 py-5 bg-slate-50/30 border-t border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-text-light text-sm font-medium">
            Showing <span className="font-bold text-text-dark">{indexOfFirstItem + 1}</span> to <span className="font-bold text-text-dark">{Math.min(indexOfLastItem, filteredData.length)}</span> of <span className="font-bold text-text-dark">{filteredData.length}</span> entries
          </p>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2.5 rounded-xl border border-slate-200 bg-white text-text-light disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              <FaChevronLeft size={10} />
            </button>
            <div className="flex items-center gap-1.5">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${
                    currentPage === i + 1 
                      ? 'bg-primary text-white shadow-premium' 
                      : 'bg-white border border-slate-200 text-text-light hover:bg-slate-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2.5 rounded-xl border border-slate-200 bg-white text-text-light disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              <FaChevronRight size={10} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
