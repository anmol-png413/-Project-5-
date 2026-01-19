import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Artwork, ApiResponse } from '../types/artwork';
import { fetchArtworks } from '../services/artworkService';

export const ArtworkTable = () => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [selectedArtworks, setSelectedArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [rowsPerPage] = useState<number>(12);
  const [selectCount, setSelectCount] = useState<number | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectUpToIndex, setSelectUpToIndex] = useState<number>(0);

  const overlayRef = useRef<OverlayPanel>(null);

  const loadArtworks = async (page: number) => {
    setLoading(true);
    try {
      const response: ApiResponse = await fetchArtworks(page);
      setArtworks(response.data);
      setTotalRecords(response.pagination.total);

      const startIndex = (page - 1) * rowsPerPage;
      const newSelectedIds = new Set(selectedIds);

      response.data.forEach((artwork, idx) => {
        const globalIndex = startIndex + idx + 1;
        if (globalIndex <= selectUpToIndex) {
          newSelectedIds.add(artwork.id);
        }
      });

      setSelectedIds(newSelectedIds);

      const selected = response.data.filter(artwork => newSelectedIds.has(artwork.id));
      setSelectedArtworks(selected);
    } catch (error) {
      console.error('Error fetching artworks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArtworks(currentPage);
  }, [currentPage, selectUpToIndex]);

  const onPageChange = (event: { first: number; rows: number; page: number }) => {
    const newPage = event.page + 1;
    setCurrentPage(newPage);
  };

  const onSelectionChange = (e: { value: Artwork[] }) => {
    const newSelectedIds = new Set(selectedIds);
    const currentPageIds = new Set(artworks.map(a => a.id));

    currentPageIds.forEach(id => newSelectedIds.delete(id));

    e.value.forEach(artwork => newSelectedIds.add(artwork.id));

    setSelectedIds(newSelectedIds);
    setSelectedArtworks(e.value);

    const startIndex = (currentPage - 1) * rowsPerPage;
    const selectedOnThisPage = e.value.length;
    const isFullPageSelected = selectedOnThisPage === artworks.length;

    if (isFullPageSelected && startIndex + selectedOnThisPage > selectUpToIndex) {
      setSelectUpToIndex(startIndex + selectedOnThisPage);
    } else if (!isFullPageSelected) {
      const maxSelectedIndex = Math.max(
        ...artworks
          .filter(a => newSelectedIds.has(a.id))
          .map((_, idx) => startIndex + idx + 1),
        0
      );
      if (maxSelectedIndex < selectUpToIndex) {
        setSelectUpToIndex(maxSelectedIndex);
      }
    }
  };

  const handleCustomSelection = () => {
    if (!selectCount || selectCount <= 0) {
      alert('Please enter a valid number');
      return;
    }

    setSelectUpToIndex(selectCount);

    const startIndex = (currentPage - 1) * rowsPerPage;
    const newSelectedIds = new Set<number>();

    artworks.forEach((artwork, idx) => {
      const globalIndex = startIndex + idx + 1;
      if (globalIndex <= selectCount) {
        newSelectedIds.add(artwork.id);
      }
    });

    setSelectedIds(newSelectedIds);

    const selected = artworks.filter(artwork => newSelectedIds.has(artwork.id));
    setSelectedArtworks(selected);

    overlayRef.current?.hide();
    setSelectCount(null);
  };

  const headerTemplate = () => {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Button
          icon="pi pi-chevron-down"
          onClick={(e) => overlayRef.current?.toggle(e)}
          style={{ padding: '4px 8px' }}
          text
        />
        <OverlayPanel ref={overlayRef}>
          <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <InputNumber
              value={selectCount}
              onValueChange={(e) => setSelectCount(e.value ?? null)}
              placeholder="Enter number of rows"
              min={1}
              style={{ width: '200px' }}
            />
            <Button
              label="Submit"
              onClick={handleCustomSelection}
              style={{ width: '100%' }}
            />
          </div>
        </OverlayPanel>
      </div>
    );
  };

  return (
    <div style={{ padding: '20px' }}>
      <DataTable
        value={artworks}
        selection={selectedArtworks}
        onSelectionChange={onSelectionChange}
        dataKey="id"
        paginator
        rows={rowsPerPage}
        totalRecords={totalRecords}
        lazy
        first={(currentPage - 1) * rowsPerPage}
        onPage={onPageChange}
        loading={loading}
        tableStyle={{ minWidth: '50rem' }}
      >
        <Column
          selectionMode="multiple"
          headerStyle={{ width: '3rem' }}
          header={headerTemplate}
        />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist Display" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Date Start" />
        <Column field="date_end" header="Date End" />
      </DataTable>
    </div>
  );
};
