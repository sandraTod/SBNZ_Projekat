package com.sbnz.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Spice {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(nullable = false)
	private String name;
	
	@Enumerated(EnumType.STRING)
	private NationalCuisine nationalCuisine;
	
	
	public Spice() {}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public NationalCuisine getNationalCuisine() {
		return nationalCuisine;
	}

	public void setNationalCuisine(NationalCuisine nationalCuisine) {
		this.nationalCuisine = nationalCuisine;
	}

	@Override
	public boolean equals(Object o) {
		if (this == o) return true;
		if (!(o instanceof Spice)) return false;
		Spice spice = (Spice) o;
		return getId() != null && getId().equals(spice.getId());
	}

	@Override
	public int hashCode() {
		return Spice.class.hashCode();
	}
	
	
	
	
	

}
