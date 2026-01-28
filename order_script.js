document.getElementById('contactForm').addEventListener('submit', function() {
    if (!this.checkValidity()) {
        e.preventDefault();
        e.stopPropagation();
    } 
    else {
        e.preventDefault();
            this.classList.add('d-none');
            document.getElementById('successMsg').classList.remove('d-none');
        }
    this.classList.add('was-validated');
});

const select = document.getElementById('fuelFilter');
const div1 = document.getElementById('fuelDiv');
const div2 = document.getElementById('spareDiv');

select.addEventListener('change', function(){

    const value = this.value;

    if (value === "fuel"){
        div1.style.display = "block";
        div2.style.display = "none";
    }
    else if (value === "spare"){
        div1.style.display = "none";
        div2.style.display = "block";
    }
    else{
        div1.style.display = "none";
        div2.style.display = "none";
    }

});

const productSelect = document.getElementById("productSelect");
const quantityInput = document.getElementById("fuelAmount");
const unitPriceSpan = document.getElementById("unitPrice");
const totalPriceSpan = document.getElementById("totalPrice");

function updatePrice() {

    if(productSelect.value === "كل الأنواع") {
        unitPriceSpan.textContent = 0;
        totalPriceSpan.textContent = 0;
        return;
    }
    else if(productSelect.value === "80") {
        unitPriceSpan.textContent = 17.75;
        totalPriceSpan.textContent = 17.75 * parseFloat(quantityInput.value);
        return;
    }
    else if(productSelect.value === "92") {
        unitPriceSpan.textContent = 19.75;
        totalPriceSpan.textContent = 19.75 * parseFloat(quantityInput.value);
        return;
    }
    else if(productSelect.value === "95") {
        unitPriceSpan.textContent = 21;
        totalPriceSpan.textContent = 21 * parseFloat(quantityInput.value);
        return;
    }
    else if(productSelect.value === "solar") {
        unitPriceSpan.textContent = 17.5;
        totalPriceSpan.textContent = 17.5 * parseFloat(quantityInput.value);
        return;
    }
    else if(productSelect.value === "gas") {
        unitPriceSpan.textContent = 10;
        totalPriceSpan.textContent = 10 * parseFloat(quantityInput.value);
        return;
    }

    unitPriceSpan.textContent = price;
    totalPriceSpan.textContent = price * quantity;

}

productSelect.addEventListener("change", updatePrice);
quantityInput.addEventListener("input", updatePrice);