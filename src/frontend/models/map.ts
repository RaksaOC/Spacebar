/* The parts of GeoJSON that the viewer draws. */
export interface MapShape { type: string; coordinates?: any; geometries?: MapShape[] }
