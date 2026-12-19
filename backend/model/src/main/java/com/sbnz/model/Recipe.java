package com.sbnz.model;

import java.util.List;
import java.util.Set;

import jakarta.persistence.*;

@Entity
public class Recipe {
	
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(nullable = false)
	private String name;
	
	@ManyToOne()
	@JoinColumn(name = "meat_id", nullable = true)
	private Meat meat;
	
	@ManyToOne()
	@JoinColumn(name = "sauce_id", nullable = true)
	private Sauce sauce;
	
	@ManyToMany()
	@JoinTable(name = "recipe_spice",
	   joinColumns = @JoinColumn(name = "recipe_id"),
	   inverseJoinColumns = @JoinColumn(name = "spice_id"))
	private Set<Spice> spices;
	
	@Column(nullable = false)
	private String description;

	@Enumerated(EnumType.STRING)
	private PreparationMethod preparationMethod;

	@Enumerated(EnumType.STRING)
	private SauceIntensity sauceIntensity;

	@Transient
	private DishIntensity baseDishIntensity;

	@Transient
	private DishIntensity dishIntensity;
	
	@Transient
	private int score;

	@Transient
	private boolean meatScored;

	@Transient
	private boolean sauceScored;

	@Transient
	private boolean spiceScored;

	@Transient
	private Integer intensityAdjustment;

	@Transient
	private Integer totalScore;
	
	
	
	public Recipe() {}
	
	
	public void addScore(int value) {
		this.score += value;
	}
	
	public boolean containsSpice(Set<Spice> spicesList) {
		if(this.spices == null || this.spices.isEmpty()) {
			System.out.println("Usla sam u prvi if");
			return false;
		}
		if(spicesList == null || spicesList.isEmpty()) {
			System.out.println("Usla sam u drugi if");
			return false;
		}
		for(Spice s : spicesList) {
			if(this.spices.contains(s)) {
				System.out.println(s);
				return true;
				
			}
		}
		return false;
	}

	public void resetInferenceState() {
		this.score = 0;

		this.meatScored = false;
		this.sauceScored = false;
		this.spiceScored = false;

		this.baseDishIntensity = null;
		this.dishIntensity = null;
		this.intensityAdjustment = null;
		this.totalScore = null;
	}
	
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

	public Meat getMeat() {
		return meat;
	}

	public void setMeat(Meat meat) {
		this.meat = meat;
	}

	public Sauce getSauce() {
		return sauce;
	}

	public void setSauce(Sauce sauce) {
		this.sauce = sauce;
	}

	public Set<Spice> getSpices() {
		return spices;
	}

	public void setSpices(Set<Spice> spices) {
		this.spices = spices;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

    public PreparationMethod getPreparationMethod() {return preparationMethod;
    }

    public void setPreparationMethod(PreparationMethod preparationMethod) {
		this.preparationMethod = preparationMethod;
    }

    public SauceIntensity getSauceIntensity() { return sauceIntensity;
    }

    public void setSauceIntensity(SauceIntensity sauceIntensity) {
        this.sauceIntensity = sauceIntensity;
    }

    public DishIntensity getBaseDishIntensity() { return baseDishIntensity;
    }

    public void setBaseDishIntensity(DishIntensity baseDishIntensity) {
		this.baseDishIntensity = baseDishIntensity;
    }

    public DishIntensity getDishIntensity() { return dishIntensity;
    }

    public void setDishIntensity(DishIntensity dishIntensity) {
        this.dishIntensity = dishIntensity;
    }

    public int getScore() {
		return score;
	}

	public void setScore(int score) {
		this.score = score;
	}

    public boolean isMeatScored() {
        return meatScored;
    }

    public void setMeatScored(boolean meatScored) {
        this.meatScored = meatScored;
    }

    public boolean isSauceScored() {
        return sauceScored;
    }

    public void setSauceScored(boolean sauceScored) {
        this.sauceScored = sauceScored;
    }

    public boolean isSpiceScored() {
        return spiceScored;
    }

    public void setSpiceScored(boolean spiceScored) {
        this.spiceScored = spiceScored;
    }

    public Integer getIntensityAdjustment() {
        return intensityAdjustment;
    }

    public void setIntensityAdjustment(Integer intensityAdjustment) {
        this.intensityAdjustment = intensityAdjustment;
    }

    public Integer getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(Integer totalScore) {
        this.totalScore = totalScore;
    }
}
