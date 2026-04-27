import React, { useState, useEffect } from 'react';

export default function Form({ fields, onSubmit, submitText = "Submit", initialData = null }) {
  const getInitialState = () => {
    return fields.reduce((acc, field) => {
      acc[field.name] = initialData ? initialData[field.name] || '' : '';
      return acc;
    }, {});
  };

  const [formData, setFormData] = useState(getInitialState());

  useEffect(() => {
    if (initialData) {
      setFormData(getInitialState());
    }
  }, [initialData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    if (!initialData) {
      // Reset form if it's not an update form
      setFormData(getInitialState());
    }
  };

  return (
    <form className="data-form" onSubmit={handleSubmit}>
      {fields.map(field => (
        <div className="form-group" key={field.name}>
          <label>{field.label}</label>
          {field.type === 'select' ? (
            <select 
              name={field.name} 
              value={formData[field.name] || ''} 
              onChange={handleChange} 
              required={field.required}
            >
              <option value="" disabled>Select {field.label}</option>
              {field.options.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          ) : (
            <input
              type={field.type || "text"}
              name={field.name}
              value={formData[field.name] || ''}
              onChange={handleChange}
              placeholder={field.placeholder}
              required={field.required}
            />
          )}
        </div>
      ))}
      <button type="submit" className="btn btn-submit">{submitText}</button>
    </form>
  );
}
