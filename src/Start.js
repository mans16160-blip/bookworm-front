import React, { Component } from "react";
import ReactDOM from "react-dom";

let deployed = false;
let url = "";

if (deployed) {
  url = "https://bookworm-service.herokuapp.com/";
} else {
  url = "http://localhost:3000/";
}

class Start extends Component {
  constructor(props) {
    super(props);

    this.state = {
      array: [],
      title: "",
      author: "",
      price: 0,
      image: "",
      id: "",
      description: "",
      amount: 1,
      totalAmount: 0,
      totalPrice: 0,
      totalTax: 0,
    };
  }

  componentDidMount() {
    // Load cart totals
    let total = JSON.parse(localStorage.getItem("total"));
    if (total == null) {
      this.setState({ totalAmount: 0, totalPrice: 0, totalTax: 0 });
    } else {
      this.setState({
        totalAmount: total.amount,
        totalPrice: total.price,
        totalTax: total.tax,
      });
    }

    // Fetch all products
    fetch(url)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          const error = (data && data.message) || response.statusText;
          return Promise.reject(error);
        }

        data.reverse();
        this.setState({ array: data });
      })
      .catch((error) => {
        console.error("There was an error!", error);
      });
  }

  reset() {
    window.location.reload(false);
  }

  // ---------------- SINGLE PRODUCT ----------------
  singleProduct(id) {
    fetch(url + "products/" + id)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          const error = (data && data.message) || response.statusText;
          return Promise.reject(error);
        }

        this.setState({
          title: data.title,
          author: data.author,
          price: data.price,
          image: data.image,
          id: data.id,               // ✅ FIXED
          description: data.description,
        });

        ReactDOM.render(
          <div id={this.state.id + "single"} className="single">
            <img alt="Full image" src={this.state.image} />
            <div>
              <h1 className="thumbnailText">
                {this.state.title} - {this.state.author}
              </h1>
              <p className="productDescription">{this.state.description}</p>

              <button
                className="cartBtn"
                onClick={() => {
                  this.addToCart(this.state.id);
                }}
              >
                <img
                  alt="cart"
                  className="cartIcon"
                  src={require("./img/cart.png")}
                />
                {this.state.price} kr
              </button>

              <button onClick={() => this.reset()}>
                <img
                  alt="arrow"
                  className="icon"
                  src={require("./img/arrow.png")}
                />
                Go back
              </button>
            </div>
          </div>,
          document.getElementById("wrapper")
        );
      });
  }

  // ---------------- ADD TO CART ----------------
  addToCart(id) {
    fetch(url + "products/" + id)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          const error = (data && data.message) || response.statusText;
          return Promise.reject(error);
        }

        this.setState({
          title: data.title,
          price: data.price,
          image: data.image,
          id: data.id,               // ✅ FIXED
        });

        let amount = 1;
        if (localStorage.getItem(this.state.id) != null) {
          amount = JSON.parse(localStorage.getItem(this.state.id)).amount + 1;
        }

        let tax = (this.state.price * 0.8) / 4;

        this.setState({
          totalAmount: this.state.totalAmount + 1,
          totalPrice: this.state.totalPrice + this.state.price,
          totalTax: this.state.totalTax + tax,
        });

        localStorage.setItem(
          "total",
          JSON.stringify({
            price: this.state.totalPrice,
            amount: this.state.totalAmount,
            tax: this.state.totalTax,
          })
        );

        const obj = {
          title: this.state.title,
          price: this.state.price * amount,
          image: this.state.image,
          id: this.state.id,
          amount: amount,
        };

        localStorage.setItem(this.state.id, JSON.stringify(obj));
        window.location.reload(false);
      })
      .catch((error) => {
        console.error("There was an error!", error);
      });
  }

  // ---------------- RENDER ----------------
  render() {
    const { array } = this.state;

    return (
      <>
        <div id="products">
          <h1>Products</h1>

          {array.map((item) => (
            <React.Fragment key={item.id}>
              <div id={item.id + "Thumbnail"} className="thumbnail">
                <div>
                  <img
                    alt="thumbnail"
                    className="thumbnailImage"
                    src={item.image}
                    onClick={() => this.singleProduct(item.id)}   // ✅ FIXED
                  />
                </div>

                <div>
                  <h2 className="thumbnailText">{item.title}</h2>
                  <span>{item.author}</span>

                  <button
                    className="cartBtn"
                    onClick={() => this.addToCart(item.id)}       // ✅ FIXED
                  >
                    <img
                      alt="cart"
                      className="cartIcon"
                      src={require("./img/cart.png")}
                    />
                    {item.price} kr
                  </button>
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </>
    );
  }
}

export default Start;
