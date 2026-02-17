
"use client";

import { useEffect, useState } from "react";
import Select from "react-select";

export default function Filters({ setFilters }) {
  const [options, setOptions] = useState({});
  const [localFilters, setLocalFilters] = useState({
    search: "",
    month: "",
    client: "",
    project: "",
    user: "",
    status: "",
    taskType: "",
    priority: ""
  });

  // Fetch filter options from API
  useEffect(() => {
    fetch("/api/filters")
      .then(res => res.json())
      .then(data => {
        setOptions({
          months: data.months?.sort(),
          clients: data.clients?.sort(),
          projects: data.projects?.sort(),
          users: data.users?.sort((a, b) => a.name.localeCompare(b.name)),
          priorities: data.priorities?.sort(),
          statuses: data.statuses?.sort(),
          taskTypes: data.taskTypes?.sort()
        });
      });
  }, []);

  const update = (key, value) => {
    const updated = { ...localFilters, [key]: value };
    setLocalFilters(updated);
    setFilters(updated);
  };

  const clearFilters = () => {
    const reset = {
      search: "",
      month: "",
      client: "",
      project: "",
      user: "",
      status: "",
      taskType: "",
      priority: ""
    };
    setLocalFilters(reset);
    setFilters(reset);
  };

  // react-select styles (wrap long options, fixed width)
  const selectStyles = {
    container: (provided) => ({
      ...provided,
      minWidth: 180,
      maxWidth: 180,
      flexShrink: 0
    }),
    control: (provided) => ({
      ...provided,
      minHeight: 36,
      borderRadius: 6,
      borderColor: "#ccc",
      boxShadow: "none",
      overflow: "hidden"
    }),
    singleValue: (provided) => ({
      ...provided,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      maxWidth: "100%"
    }),
    menu: (provided) => ({
      ...provided,
      minWidth: "auto"
    }),
    option: (provided) => ({
      ...provided,
      whiteSpace: "normal", // wrap text
      wordBreak: "break-word",
      overflow: "visible",
      textOverflow: "clip"
    })
  };

  // Helper to map simple array to react-select options
  const mapOptions = (arr) => arr?.map((o) => ({ value: o, label: o }));

  return (
    <div className="filters-wrapper">

      {/* Search Bar */}
      <div className="search-bar">
        <input
          placeholder="Search..."
          value={localFilters.search}
          onChange={e => update("search", e.target.value)}
        />
      </div>

      {/* Filters */}
      <div className="filters">

        {/* Month */}
        <Select
          options={mapOptions(options.months)}
          value={mapOptions(options.months)?.find(o => o.value === localFilters.month) || null}
          onChange={selected => update("month", selected?.value || "")}
          placeholder="All Months"
          isClearable
          isSearchable
          styles={selectStyles}
        />

        {/* Client */}
        <Select
          options={mapOptions(options.clients)}
          value={mapOptions(options.clients)?.find(o => o.value === localFilters.client) || null}
          onChange={selected => update("client", selected?.value || "")}
          placeholder="All Clients"
          isClearable
          isSearchable
          styles={selectStyles}
        />

        {/* Project */}
        <Select
          options={mapOptions(options.projects)}
          value={mapOptions(options.projects)?.find(o => o.value === localFilters.project) || null}
          onChange={selected => update("project", selected?.value || "")}
          placeholder="All Projects"
          isClearable
          isSearchable
          styles={selectStyles}
        />

        {/* Priority */}
        <Select
          options={mapOptions(options.priorities)}
          value={mapOptions(options.priorities)?.find(o => o.value === localFilters.priority) || null}
          onChange={selected => update("priority", selected?.value || "")}
          placeholder="All Priorities"
          isClearable
          isSearchable
          styles={selectStyles}
        />

        {/* User */}
        <Select
          options={options.users?.map(u => ({ value: u.email, label: u.name }))}
          value={options.users
            ?.map(u => ({ value: u.email, label: u.name }))
            .find(o => o.value === localFilters.user) || null}
          onChange={selected => update("user", selected?.value || "")}
          placeholder="All Users"
          isClearable
          isSearchable
          styles={selectStyles}
        />

        {/* Status */}
        <Select
          options={mapOptions(options.statuses)}
          value={mapOptions(options.statuses)?.find(o => o.value === localFilters.status) || null}
          onChange={selected => update("status", selected?.value || "")}
          placeholder="All Status"
          isClearable
          isSearchable
          styles={selectStyles}
        />

        {/* Task Type */}
        <Select
          options={mapOptions(options.taskTypes)}
          value={mapOptions(options.taskTypes)?.find(o => o.value === localFilters.taskType) || null}
          onChange={selected => update("taskType", selected?.value || "")}
          placeholder="All Task Types"
          isClearable
          isSearchable
          styles={selectStyles}
        />

        {/* Clear Button */}
        <button className="clear-btn" onClick={clearFilters}>
          Clear Filters
        </button>
      </div>
    </div>
  );
}
